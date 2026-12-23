// npm run new-game -- mio-gioco "Mio gioco"
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [id, name = id] = process.argv.slice(2);
if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id ?? '')) {
  console.error('Uso: npm run new-game -- nome-cartella "Nome del gioco"');
  process.exit(1);
}
const dir = join(import.meta.dirname, '..', 'src', 'games', id);
if (existsSync(dir)) {
  console.error(`Esiste già: ${dir}`);
  process.exit(1);
}
mkdirSync(dir);
const w = (f, s) => writeFileSync(join(dir, f), s);

w('meta.ts', `import type { GameMeta } from '@/lib/types';

const meta: GameMeta = {
  id: '${id}',
  name: ${JSON.stringify(name)},
  icon: '🎲',
  tagline: 'Vince chi tocca di più',
  rules: ['Tocca il pulsante più volte che puoi.'],
  minPlayers: 2,
};
export default meta;
`);
w('server.ts', `import type { GameFactory } from '@/server/engine';

const gioco: GameFactory = (ctx) => {
  const taps: Record<string, number> = Object.fromEntries(ctx.players.map((p) => [p.id, 0]));
  ctx.phase(10_000, () => ctx.finish(taps));
  return {
    input(id, msg) {
      if (msg.t !== 'tap') return;
      taps[id]++;
      ctx.push();
    },
    tv: () => ({ taps }),
    player: (id) => ({ mine: taps[id] }),
  };
};
export default gioco;
`);
w('Tv.tsx', `'use client';
import type { TvProps } from '@/lib/props';
import { Chip } from '@/ui/bits';

export default function Tv({ view, room, player }: TvProps<{ taps: Record<string, number> }>) {
  return (
    <div className="quiz">
      <h1>Toccate!</h1>
      <div className="chips">{room.participants.map((id) => <Chip key={id} p={player(id)}><b>{view.taps[id]}</b></Chip>)}</div>
    </div>
  );
}
`);
w('Phone.tsx', `'use client';
import type { PhoneProps } from '@/lib/props';

export default function Phone({ view, send }: PhoneProps<{ mine: number }>) {
  return <button className="bigpad" onPointerDown={() => send({ t: 'tap' })}><span className="arrow">{view.mine}</span></button>;
}
`);
await import('./gen-registry.mjs');
console.log(`Creato src/games/${id}. È già giocabile: npm run dev`);
