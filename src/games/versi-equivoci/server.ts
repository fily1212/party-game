import type { GameFactory } from '@/server/engine';
import { shuffle } from '@/lib/text';
import { SCENE } from './content';

const versi: GameFactory = (ctx) => {
  const order = shuffle(ctx.players).map((p) => p.id);
  const turns = order.length <= 3 ? [...order, ...order] : order.slice(0, 8);
  const score: Record<string, number> = {};
  let n = -1;
  let phase: 'ready' | 'act' | 'show' = 'ready';
  let options: string[] = [];
  let right = 0;
  let votes = new Map<string, number>();

  const actor = () => ctx.players.find((p) => p.id === turns[n]);
  const next = () => {
    n++;
    while (n < turns.length && !actor()!.connected) n++;
    if (n >= turns.length) return ctx.finish(score);
    options = ctx.draw('versi', SCENE, 4);
    right = Math.floor(Math.random() * 4);
    votes = new Map();
    phase = 'ready';
    ctx.phase(12_000, act);
  };
  const act = () => {
    phase = 'act';
    ctx.phase(30_000, show);
  };
  const show = () => {
    phase = 'show';
    for (const [id, v] of votes) if (v === right) {
      score[id] = (score[id] || 0) + 3;
      score[turns[n]] = (score[turns[n]] || 0) + 3 / Math.max(1, ctx.players.length - 1);
    }
    ctx.phase(7000, next);
  };
  const check = () => {
    if (phase === 'show' || n >= turns.length) return;
    if (!actor()!.connected) return next();
    if (phase === 'act' && ctx.online().every((p) => p.id === turns[n] || votes.has(p.id))) show();
  };
  next();
  const base = () => ({
    n: n + 1, total: turns.length, phase, actor: turns[n], options: phase === 'ready' ? [] : options, done: [...votes.keys()],
    ...(phase === 'show' ? { right, votes: [...votes] } : {}),
  });
  return {
    input(id, m) {
      if (id === turns[n]) {
        if (m.t === 'go' && phase === 'ready') act();
        return;
      }
      if (phase !== 'act' || votes.has(id) || !Number.isInteger(m.a) || !options[m.a]) return;
      votes.set(id, m.a);
      ctx.push();
      check();
    },
    presence: check,
    tv: base,
    player: (id) => ({ ...base(), scene: id === turns[n] ? options[right] : null, mine: votes.get(id) ?? null }),
  };
};
export default versi;
