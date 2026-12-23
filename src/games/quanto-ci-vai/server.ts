import type { GameFactory } from '@/server/engine';
import { ADULTI, STIME } from './content';

const stima: GameFactory = (ctx) => {
  const spicy = ctx.adult ? ctx.draw('stime-18', ADULTI, 2) : [];
  const list = [...ctx.draw('stime', STIME, 6 - spicy.length), ...spicy];
  const score: Record<string, number> = {};
  let n = -1;
  let open = false;
  let guess = new Map<string, number>();
  let rank: { id: string; v: number; pts: number }[] = [];

  const next = () => {
    n++;
    if (n >= list.length) return ctx.finish(score);
    guess = new Map();
    open = true;
    ctx.phase(30_000, reveal);
  };
  const reveal = () => {
    open = false;
    const truth = list[n].a;
    const err = (v: number) => Math.abs(v - truth);
    const sorted = [...guess].sort((a, b) => err(a[1]) - err(b[1]));
    rank = sorted.map(([id, v]) => {
      // A parità di errore stessi punti.
      const pos = sorted.findIndex(([, w]) => err(w) === err(v));
      const pts = Math.max(1, 10 - pos * 3) * (v === truth ? 2 : 1);
      score[id] = (score[id] || 0) + pts;
      return { id, v, pts };
    });
    ctx.phase(8000, next);
  };
  const check = () => {
    if (open && ctx.online().every((p) => guess.has(p.id))) reveal();
  };
  next();
  const base = () => ({
    n: n + 1, total: list.length, q: list[n]?.q, unit: list[n]?.u, open,
    answered: [...guess.keys()], truth: open ? null : list[n]?.a, rank: open ? [] : rank,
  });
  return {
    input(id, m) {
      if (!open || guess.has(id) || typeof m.v !== 'number' || !Number.isFinite(m.v) || m.v < 0 || m.v > 1e12) return;
      guess.set(id, Math.round(m.v));
      ctx.push();
      check();
    },
    presence: check,
    tv: base,
    player: (id) => ({ ...base(), mine: guess.get(id) ?? null }),
  };
};
export default stima;
