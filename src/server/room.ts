import { randomUUID } from 'node:crypto';
import {
  MAX_PLAYERS, type Command, type GameMeta, type PlayerInfo, type RoomState, type RoundResult, type Team, type ViewPacket,
} from '@/lib/types';
import { clean, shuffle } from '@/lib/text';
import { AVATARS, COLORS } from '@/lib/avatars';
import { serverGames } from '@/games/_registry.server';
import type { Ctx, GameInstance } from './engine';

export interface Transport {
  tv(event: string, data?: unknown): void;
  player(id: string, event: string, data?: unknown): void;
}

interface Player extends PlayerInfo {
  token: string;
  leftAt: number;
}

const INTRO_MS = 45_000;
const AUTO_NEXT_MS = 15_000;
const LOBBY_GRACE_MS = 5 * 60_000;

export class Room {
  readonly hostToken = randomUUID();
  readonly players = new Map<string, Player>();
  lastSeen = Date.now();
  tvCount = 0;

  private status: RoomState['status'] = 'lobby';
  private settings = { teams: false, adult: false };
  private teamScores: [number, number] = [0, 0];
  private meta: GameMeta | null = null;
  private run = 0;
  private participants: Player[] = [];
  private ready = new Set<string>();
  private result: RoundResult | null = null;
  private queue: string[] = [];
  private inSerata = false;
  private game: GameInstance | null = null;
  private stopGame: (() => void) | null = null;
  private endsAt: number | null = null;
  private totalMs = 0;
  private flushing = false;
  private autoTimer: NodeJS.Timeout | null = null;
  private autoAt: number | null = null;
  private drawn = new Map<string, Set<number>>();

  constructor(
    readonly code: string,
    private io: Transport,
    private joinBase: string | null = null,
    /** >1 accelera tutti i timer: serve alle prove automatiche. */
    private speed = 1,
  ) {}

  // ---------- giocatori ----------

  join(input: { name?: unknown; avatar?: unknown; token?: unknown }): { id: string; token: string } | { error: string } {
    const back = [...this.players.values()].find((p) => p.token === input.token);
    if (back) {
      back.connected = true;
      this.presence();
      return { id: back.id, token: back.token };
    }
    const base = clean(input.name, 14);
    if (!base) return { error: 'Scrivi il tuo nome per entrare.' };
    if (this.players.size >= MAX_PLAYERS) return { error: `La stanza è piena (massimo ${MAX_PLAYERS}).` };
    const names = new Set([...this.players.values()].map((p) => p.name.toLowerCase()));
    let name = base;
    for (let i = 2; names.has(name.toLowerCase()); i++) name = `${base.slice(0, 12)} ${i}`;
    const used = new Set([...this.players.values()].map((p) => p.color));
    const reds = [...this.players.values()].filter((p) => p.team === 0).length;
    const p: Player = {
      id: randomUUID().slice(0, 8),
      token: randomUUID(),
      name,
      avatar: AVATARS.includes(input.avatar as string) ? (input.avatar as string) : AVATARS[this.players.size % AVATARS.length],
      color: COLORS.find((c) => !used.has(c)) ?? COLORS[0],
      team: reds * 2 > this.players.size ? 1 : 0,
      score: 0,
      connected: true,
      leftAt: 0,
    };
    this.players.set(p.id, p);
    this.presence();
    return { id: p.id, token: p.token };
  }

  disconnect(id: string) {
    const p = this.players.get(id);
    if (!p) return;
    p.connected = false;
    p.leftAt = Date.now();
    this.presence();
  }

  remove(id: string) {
    const p = this.players.get(id);
    if (!p) return;
    p.connected = false;
    this.players.delete(id);
    this.io.player(id, 'kicked');
    this.presence();
  }

  /** Toglie dalla lobby chi è uscito da troppo tempo. */
  sweep(now = Date.now()) {
    if (this.status !== 'lobby') return;
    for (const p of this.players.values()) if (!p.connected && now - p.leftAt > LOBBY_GRACE_MS) this.remove(p.id);
  }

  private presence() {
    this.lastSeen = Date.now();
    this.sync();
    if (this.status === 'intro') this.checkReady();
    if (this.status === 'play') {
      this.guard(() => this.game?.presence?.());
      this.flush();
    }
  }

  get captain(): string | null {
    for (const p of this.players.values()) if (p.connected) return p.id;
    return null;
  }

  private online = () => [...this.players.values()].filter((p) => p.connected);

  // ---------- comandi ----------

  /** `by` è l'id del giocatore, oppure null se il comando viene dalla TV. Restituisce un errore leggibile. */
  command(cmd: Command, by: string | null): string | null {
    this.lastSeen = Date.now();
    if (!cmd || typeof cmd !== 'object') return null;
    if (by) {
      const p = this.players.get(by);
      if (!p) return null;
      if (cmd.c === 'team') {
        if (this.status === 'lobby' && (cmd.team === 0 || cmd.team === 1)) p.team = cmd.team;
        this.sync();
        return null;
      }
      if (cmd.c === 'ready') {
        this.ready.add(by);
        this.sync();
        this.checkReady();
        return null;
      }
      if (by !== this.captain) return 'Solo il capotavola può farlo.';
    }
    switch (cmd.c) {
      case 'settings':
        if (this.status !== 'lobby') return 'Si cambia solo dalla lobby.';
        if (typeof cmd.teams === 'boolean') this.settings.teams = cmd.teams;
        if (typeof cmd.adult === 'boolean') this.settings.adult = cmd.adult;
        break;
      case 'shuffle':
        if (this.status !== 'lobby') return null;
        shuffle(this.online()).forEach((p, i) => (p.team = (i % 2) as Team));
        break;
      case 'reset':
        if (this.status !== 'lobby') return null;
        for (const p of this.players.values()) p.score = 0;
        this.teamScores = [0, 0];
        break;
      case 'kick':
        if (typeof cmd.id === 'string') this.remove(cmd.id);
        return null;
      case 'start': {
        if (this.status !== 'lobby') return 'C’è già un gioco in corso.';
        const err = this.problem(cmd.game);
        if (err) return err;
        this.inSerata = false;
        this.queue = [];
        this.intro(cmd.game);
        return null;
      }
      case 'serata': {
        if (this.status !== 'lobby') return 'C’è già un gioco in corso.';
        const ok = Object.keys(serverGames).filter((id) => !serverGames[id].meta.untimed && !this.problem(id));
        if (!ok.length) return 'Servono almeno 2 giocatori.';
        const n = Math.min(10, Math.max(1, Math.floor(Number(cmd.n)) || 5));
        this.queue = shuffle(ok).slice(0, n);
        this.inSerata = true;
        for (const p of this.players.values()) p.score = 0;
        this.teamScores = [0, 0];
        this.intro(this.queue.shift()!);
        return null;
      }
      case 'go':
        if (this.status === 'intro') this.play();
        return null;
      case 'next':
        if (this.status === 'results' || this.status === 'final') this.advance();
        return null;
      case 'stop':
        this.toLobby();
        return null;
    }
    this.sync();
    return null;
  }

  private problem(id: unknown): string | null {
    const g = typeof id === 'string' && Object.hasOwn(serverGames, id) ? serverGames[id] : null;
    if (!g) return 'Gioco sconosciuto.';
    if (g.meta.adultOnly && !this.settings.adult) return 'Attiva prima la modalità adulti.';
    if (this.online().length < g.meta.minPlayers) return `${g.meta.name} si gioca da ${g.meta.minPlayers} in su.`;
    return null;
  }

  // ---------- ciclo di una partita ----------

  private intro(id: string) {
    this.clearAuto();
    this.meta = serverGames[id].meta;
    this.status = 'intro';
    this.run++;
    this.result = null;
    this.ready.clear();
    this.participants = this.online();
    if (this.meta.teamsOnly || this.settings.teams) this.balance(this.meta.minPerTeam ?? 1);
    this.auto(INTRO_MS, () => this.play());
    this.sync();
  }

  private balance(min: number) {
    const online = this.online();
    for (const t of [0, 1] as Team[]) {
      const other = (1 - t) as Team;
      while (
        online.filter((p) => p.team === t).length < min &&
        online.filter((p) => p.team === other).length > min
      ) {
        online.filter((p) => p.team === other).pop()!.team = t;
      }
    }
  }

  private checkReady() {
    const on = this.online();
    if (this.status === 'intro' && on.length && on.every((p) => this.ready.has(p.id))) this.play();
  }

  private play() {
    this.clearAuto();
    const meta = this.meta!;
    // Chi è entrato durante la spiegazione gioca; chi è uscito no.
    this.participants = this.online();
    if (this.participants.length < meta.minPlayers) return this.toLobby();
    if (meta.teamsOnly || this.settings.teams) this.balance(meta.minPerTeam ?? 1);
    this.status = 'play';
    this.endsAt = null;
    const { ctx, stop } = this.context(this.run);
    this.stopGame = stop;
    this.sync();
    this.guard(() => {
      this.game = serverGames[meta.id].create(ctx);
    });
    this.flush();
  }

  private context(run: number): { ctx: Ctx; stop: () => void } {
    const room = this;
    const speed = this.speed;
    const timers = new Set<NodeJS.Timeout>();
    let phaseTimer: NodeJS.Timeout | null = null;
    let alive = true;
    const stop = () => {
      alive = false;
      timers.forEach((t) => clearTimeout(t));
      if (phaseTimer) clearTimeout(phaseTimer);
    };
    const safe = (fn: () => void) => () => {
      if (alive) room.guard(fn);
    };
    const ctx: Ctx = {
      players: this.participants,
      online: () => room.participants.filter((p) => p.connected),
      teams: this.settings.teams || !!this.meta?.teamsOnly,
      adult: this.settings.adult,
      now: () => Date.now(),
      captain: () => room.participants.find((p) => p.connected)?.id ?? null,
      phase(ms, onEnd) {
        if (!alive) return;
        if (phaseTimer) clearTimeout(phaseTimer);
        room.totalMs = ms / speed;
        room.endsAt = Date.now() + ms / speed;
        phaseTimer = setTimeout(safe(onEnd), ms / speed);
        room.flush();
      },
      left: () => Math.max(0, ((room.endsAt ?? 0) - Date.now()) * speed),
      after(ms, fn) {
        if (!alive) return () => {};
        const t = setTimeout(() => {
          timers.delete(t);
          safe(fn)();
        }, ms / speed);
        timers.add(t);
        return () => {
          clearTimeout(t);
          timers.delete(t);
        };
      },
      every(ms, fn) {
        if (!alive) return () => {};
        const t = setInterval(safe(fn), ms / speed);
        timers.add(t);
        return () => {
          clearInterval(t);
          timers.delete(t);
        };
      },
      push: () => alive && room.flush(),
      pushTv: () => {
        if (alive && room.game) room.guard(() => room.io.tv('view', room.packet(room.game!.tv())));
      },
      emitTv: (name, data) => alive && room.io.tv('ev', { run, name, data }),
      emitPlayer: (id, name, data) => alive && room.io.player(id, 'ev', { run, name, data }),
      draw(key, pool, n) {
        let seen = room.drawn.get(key);
        if (!seen) room.drawn.set(key, (seen = new Set()));
        const out: number[] = [];
        const take = () => {
          for (const i of shuffle(pool.map((_, i) => i))) {
            if (out.length >= n) return;
            if (!seen!.has(i) && !out.includes(i)) {
              seen!.add(i);
              out.push(i);
            }
          }
        };
        take();
        if (out.length < Math.min(n, pool.length)) {
          seen.clear();
          out.forEach((i) => seen!.add(i));
          take();
        }
        return out.map((i) => pool[i]);
      },
      finish(raw, note) {
        if (!alive) return;
        stop();
        room.finish(raw, note ?? null);
      },
    };
    return { ctx, stop };
  }

  private finish(raw: Record<string, number>, note: string | null) {
    const max = Math.max(0, ...this.participants.map((p) => raw[p.id] || 0));
    const points: Record<string, number> = {};
    for (const p of this.participants) {
      points[p.id] = max > 0 ? Math.round((Math.max(0, raw[p.id] || 0) / max) * 1000) : 0;
      p.score += points[p.id];
    }
    let teamPoints: [number, number] | null = null;
    if (this.settings.teams) {
      teamPoints = [0, 1].map((t) => {
        const m = this.participants.filter((p) => p.team === t);
        return m.length ? Math.round(m.reduce((s, p) => s + points[p.id], 0) / m.length) : 0;
      }) as [number, number];
      this.teamScores[0] += teamPoints[0];
      this.teamScores[1] += teamPoints[1];
    }
    this.result = { points, teamPoints, note };
    this.game = null;
    this.stopGame = null;
    this.status = 'results';
    if (this.queue.length || this.inSerata) this.auto(AUTO_NEXT_MS, () => this.advance());
    this.sync();
  }

  private advance() {
    this.clearAuto();
    if (this.status === 'results' && this.inSerata) {
      // Salta i giochi diventati impossibili perché qualcuno è uscito.
      while (this.queue.length) {
        const id = this.queue.shift()!;
        if (!this.problem(id)) return this.intro(id);
      }
      this.status = 'final';
      this.inSerata = false;
      this.sync();
      return;
    }
    this.toLobby();
  }

  private toLobby() {
    this.clearAuto();
    this.stopGame?.();
    this.stopGame = null;
    this.game = null;
    this.meta = null;
    this.queue = [];
    this.inSerata = false;
    this.result = null;
    this.status = 'lobby';
    this.sync();
  }

  private auto(ms: number, fn: () => void) {
    this.clearAuto();
    this.autoAt = Date.now() + ms / this.speed;
    this.autoTimer = setTimeout(fn, ms / this.speed);
  }
  private clearAuto() {
    if (this.autoTimer) clearTimeout(this.autoTimer);
    this.autoTimer = null;
    this.autoAt = null;
  }

  input(id: string, msg: unknown) {
    this.lastSeen = Date.now();
    if (this.status !== 'play' || !this.game || !msg || typeof msg !== 'object') return;
    if (!this.participants.some((p) => p.id === id)) return;
    this.guard(() => this.game!.input(id, msg));
  }

  /** Un errore in un mini-gioco chiude la partita, non il server. */
  private guard(fn: () => void) {
    try {
      fn();
    } catch (e) {
      console.error(`[${this.code}] errore nel gioco ${this.meta?.id}:`, e);
      this.onError?.(e);
      this.toLobby();
    }
  }
  onError?: (e: unknown) => void;

  // ---------- invio dello stato ----------

  private packet(data: unknown): ViewPacket {
    return { run: this.run, endsAt: this.endsAt, totalMs: this.totalMs, data };
  }

  private flush() {
    if (this.flushing) return;
    this.flushing = true;
    setImmediate(() => {
      this.flushing = false;
      this.sendViews();
    });
  }

  private sendViews(only?: string | 'tv') {
    const g = this.game;
    if (!g || this.status !== 'play') return;
    this.guard(() => {
      if (!only || only === 'tv') this.io.tv('view', this.packet(g.tv()));
      for (const p of this.participants) {
        if (p.connected && (!only || only === p.id)) this.io.player(p.id, 'view', this.packet(g.player(p.id)));
      }
    });
  }

  state(): RoomState {
    return {
      code: this.code,
      joinBase: this.joinBase,
      status: this.status,
      players: [...this.players.values()].map(({ token: _t, leftAt: _l, ...p }) => p),
      captain: this.captain,
      settings: this.settings,
      teamScores: this.teamScores,
      gameId: this.meta?.id ?? null,
      run: this.run,
      participants: this.participants.map((p) => p.id),
      ready: [...this.ready],
      result: this.result,
      queueLeft: this.queue.length,
      autoAt: this.autoAt,
    };
  }

  sync() {
    const s = this.state();
    this.io.tv('room', s);
    for (const p of this.players.values()) if (p.connected) this.io.player(p.id, 'room', s);
  }

  /** Manda tutto a chi si è appena (ri)collegato. */
  hello(who: string | 'tv') {
    const s = this.state();
    if (who === 'tv') this.io.tv('room', s);
    else this.io.player(who, 'room', s);
    this.sendViews(who);
  }

  close() {
    this.clearAuto();
    this.stopGame?.();
  }
}
