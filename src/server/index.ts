import { createServer } from 'node:http';
import next from 'next';
import { Server, type Socket } from 'socket.io';
import { clean } from '@/lib/text';
import { Room, type Transport } from './room';

const dev = process.argv.includes('--dev');
const port = Number(process.env.PORT) || 3000;
const hostname = process.env.HOSTNAME_BIND || '0.0.0.0';
const publicUrl = (process.env.PUBLIC_URL || '').replace(/\/+$/, '') || null;
const speed = Number(process.env.GAME_SPEED) || 1;
const MAX_ROOMS = Number(process.env.MAX_ROOMS) || 200;
const IDLE_MS = 45 * 60_000;

const rooms = new Map<string, Room>();
// Niente lettere che si confondono sullo schermo della TV (I/1, O/0...).
const LETTERS = 'ABCDEFGHJKLMNPRSTUVZ';

function newCode(): string {
  let code: string;
  do code = Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('');
  while (rooms.has(code));
  return code;
}

/** Secchiello di gettoni: `rate` messaggi al secondo, con un po' di margine. */
function limiter(rate: number, burst: number) {
  let tokens = burst;
  let last = Date.now();
  return () => {
    const now = Date.now();
    tokens = Math.min(burst, tokens + ((now - last) / 1000) * rate);
    last = now;
    if (tokens < 1) return false;
    tokens--;
    return true;
  };
}

async function main() {
  const app = next({ dev, hostname, port });
  await app.prepare();
  const handle = app.getRequestHandler();

  const server = createServer((req, res) => {
    if (req.url === '/healthz') {
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify({ ok: true, rooms: rooms.size }));
      return;
    }
    handle(req, res);
  });
  const io = new Server(server, { maxHttpBufferSize: 100_000, pingInterval: 10_000, pingTimeout: 12_000 });

  const transport = (code: string): Transport => ({
    tv: (ev, data) => io.to(`tv:${code}`).emit(ev, data),
    player: (id, ev, data) => io.to(`p:${id}`).emit(ev, data),
  });

  io.on('connection', (socket: Socket) => {
    let room: Room | null = null;
    let me: string | null = null; // id del giocatore; null = TV
    const okInput = limiter(70, 140);
    const okOpen = limiter(0.5, 8);
    type Ack = (r: unknown) => void;
    const isFn = (f: unknown): f is Ack => typeof f === 'function';

    socket.on('sync', (ack: unknown) => isFn(ack) && ack(Date.now()));

    socket.on('tv', (req: any, ack: unknown) => {
      if (!isFn(ack) || room || !okOpen()) return;
      let r = rooms.get(clean(req?.code, 4).toUpperCase());
      if (!r || r.hostToken !== req?.token) {
        if (rooms.size >= MAX_ROOMS) return ack({ error: 'Il server ha troppe stanze aperte. Riprova tra poco.' });
        const code = newCode();
        r = new Room(code, transport(code), publicUrl, speed);
        rooms.set(code, r);
      }
      room = r;
      room.tvCount++;
      socket.join(`tv:${room.code}`);
      ack({ code: room.code, token: room.hostToken });
      room.hello('tv');
    });

    socket.on('join', (req: any, ack: unknown) => {
      if (!isFn(ack) || room || !okOpen()) return;
      const r = rooms.get(clean(req?.code, 4).toUpperCase());
      if (!r) return ack({ error: 'Stanza non trovata. Controlla il codice sulla TV.', gone: true });
      const res = r.join(req);
      if ('error' in res) return ack(res);
      room = r;
      me = res.id;
      socket.join(`p:${me}`);
      ack(res);
      room.hello(me);
    });

    socket.on('cmd', (cmd: any, ack: unknown) => {
      if (!room || !okInput()) return;
      const err = room.command(cmd, me);
      if (isFn(ack)) ack(err);
    });

    socket.on('in', (msg: unknown) => {
      if (room && me && okInput()) room.input(me, msg);
    });

    socket.on('leave', () => {
      if (room && me) room.remove(me);
      room = null;
      me = null;
    });

    socket.on('disconnect', () => {
      if (!room) return;
      if (!me) {
        room.tvCount--;
        return;
      }
      // Lo stesso telefono può essersi già ricollegato con un'altra connessione.
      if (!io.sockets.adapter.rooms.get(`p:${me}`)?.size) room.disconnect(me);
    });
  });

  setInterval(() => {
    const now = Date.now();
    for (const [code, r] of rooms) {
      r.sweep(now);
      const empty = r.tvCount <= 0 && ![...r.players.values()].some((p) => p.connected);
      if (empty && now - r.lastSeen > IDLE_MS) {
        r.close();
        rooms.delete(code);
      }
    }
  }, 60_000).unref();

  server.listen(port, hostname, () => console.log(`Tavolata pronta su http://localhost:${port}`));

  const quit = () => {
    io.close();
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000).unref();
  };
  process.on('SIGTERM', quit);
  process.on('SIGINT', quit);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
