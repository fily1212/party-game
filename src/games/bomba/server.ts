import type { GameFactory } from '@/server/engine';
import { pick, shuffle } from '@/lib/text';

type Task =
  | { kind: 'tap'; n: number }
  | { kind: 'shake' }
  | { kind: 'calc'; q: string; options: number[] }
  | { kind: 'order'; nums: number[] }
  | { kind: 'swipe'; dirs: string[] };

const bomba: GameFactory = (ctx) => {
  const lives = new Map(ctx.players.map((p) => [p.id, ctx.players.length <= 3 ? 2 : 1]));
  const outAt = new Map<string, number>(); // ordine di eliminazione
  const passes: Record<string, number> = {};
  let holder = pick(ctx.players).id;
  let task: Task = { kind: 'tap', n: 1 };
  let taskId = 0;
  let given = 0;
  let answer = 0;
  let phase: 'ready' | 'hot' | 'boom' = 'ready';
  let lit = 0;
  let fuse = 0;
  let ended = false;

  const alive = () => ctx.online().filter((p) => lives.get(p.id)! > 0);
  const give = (id: string) => {
    holder = id;
    taskId++;
    given = ctx.now();
    const kind = pick(['tap', 'shake', 'calc', 'order', 'swipe'] as const);
    if (kind === 'tap') task = { kind, n: 14 };
    else if (kind === 'shake') task = { kind };
    else if (kind === 'order') task = { kind, nums: shuffle([1, 2, 3, 4, 5, 6]) };
    else if (kind === 'swipe') task = { kind, dirs: Array.from({ length: 4 }, () => pick(['↑', '↓', '←', '→'])) };
    else {
      const a = 3 + Math.floor(Math.random() * 7);
      const b = 3 + Math.floor(Math.random() * 7);
      const c = Math.floor(Math.random() * 10);
      answer = a * b + c;
      task = { kind, q: `${a} × ${b} + ${c}`, options: shuffle([answer, answer + 10, answer - 1 - Math.floor(Math.random() * 3), answer + 2]) };
    }
  };
  const light = (first?: string) => {
    const pool = alive();
    if (pool.length <= 1) return end();
    phase = 'ready';
    give(first && pool.some((p) => p.id === first) ? first : pick(pool).id);
    ctx.after(2500, () => {
      phase = 'hot';
      given = lit = ctx.now();
      fuse = 14_000 + Math.random() * 16_000;
      ctx.push();
      ctx.after(fuse, boom);
    });
    ctx.push();
  };
  const boom = () => {
    phase = 'boom';
    const l = lives.get(holder)! - 1;
    lives.set(holder, l);
    if (l <= 0) outAt.set(holder, outAt.size);
    ctx.emitTv('boom');
    ctx.emitPlayer(holder, 'boom');
    ctx.push();
    ctx.after(3500, () => light());
  };
  const end = () => {
    if (ended) return;
    ended = true;
    const n = ctx.players.length;
    const raw = Object.fromEntries(
      ctx.players.map((p) => [p.id, (outAt.has(p.id) ? 10 + (60 * outAt.get(p.id)!) / n : p.connected ? 100 : 0) + Math.min(10, passes[p.id] || 0)]),
    );
    const win = alive()[0];
    ctx.finish(raw, win ? `${win.name} è l’ultimo intero.` : undefined);
  };
  light();

  return {
    input(id, m) {
      if (phase !== 'hot' || id !== holder || m.id !== taskId) return;
      // Nessuno risolve una prova in meno di 4 decimi: sarebbe un messaggio doppio o un trucco.
      if (ctx.now() - given < 400 && process.env.NODE_ENV === 'production') return;
      if (task.kind === 'calc' && m.a !== answer) {
        ctx.emitPlayer(id, 'wrong');
        give(id);
        return ctx.push();
      }
      passes[id] = (passes[id] || 0) + 1;
      give(pick(alive().filter((p) => p.id !== id))?.id ?? id);
      ctx.emitTv('pass');
      ctx.push();
    },
    presence() {
      if (phase === 'boom' || ended) return;
      const a = alive();
      if (a.length > 1 && !a.some((p) => p.id === holder)) give(pick(a).id);
    },
    tv: () => ({ phase, holder, kind: task.kind, lives: [...lives], heat: phase === 'hot' ? lit : null }),
    player: (id) => ({ phase, holder, lives: lives.get(id), task: id === holder && phase === 'hot' ? { ...task, id: taskId } : null }),
  };
};
export default bomba;
