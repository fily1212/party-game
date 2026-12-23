import type { GameFactory } from '@/server/engine';
import { shuffle } from '@/lib/text';
import { ADULTI, PACCHI, type Pacco } from './content';

const asta: GameFactory = (ctx) => {
  const list: Pacco[] = shuffle([...ctx.draw('asta', PACCHI, ctx.adult ? 4 : 6), ...(ctx.adult ? ctx.draw('asta-18', ADULTI, 2) : [])]);
  const coins = Object.fromEntries(ctx.players.map((p) => [p.id, 100]));
  const pts: Record<string, number> = Object.fromEntries(ctx.players.map((p) => [p.id, 0]));
  let n = -1;
  let phase: 'bid' | 'show' = 'bid';
  let bids = new Map<string, number>();
  let winner: string | null = null;

  const next = () => {
    n++;
    if (n >= list.length) {
      const raw = Object.fromEntries(ctx.players.map((p) => [p.id, Math.max(0, pts[p.id] + coins[p.id] / 2)]));
      const best = ctx.players.reduce((a, b) => (raw[b.id] > raw[a.id] ? b : a));
      return ctx.finish(raw, `${best.name} chiude con ${Math.round(raw[best.id])} punti tra pacchi e monete.`);
    }
    phase = 'bid';
    bids = new Map();
    winner = null;
    ctx.phase(30_000, show);
  };
  const show = () => {
    phase = 'show';
    // A parità vince chi ha puntato prima: la Map conserva l'ordine.
    let top = 0;
    for (const [id, b] of bids) if (b > top) (top = b), (winner = id);
    if (winner) {
      coins[winner] -= top;
      pts[winner] += list[n].v;
    }
    ctx.phase(9000, next);
  };
  const check = () => {
    if (phase === 'bid' && ctx.online().every((p) => bids.has(p.id) || coins[p.id] === 0)) show();
  };
  next();
  const base = () => ({
    n: n + 1, total: list.length, phase, hint: list[n]?.indizio, coins, pts, done: [...bids.keys()],
    ...(phase === 'show' ? { winner, what: list[n].dentro, v: list[n].v, bids: [...bids].sort((a, b) => b[1] - a[1]) } : {}),
  });
  return {
    input(id, m) {
      if (phase !== 'bid' || bids.has(id) || !Number.isInteger(m.b) || m.b < 0 || m.b > coins[id]) return;
      bids.set(id, m.b);
      ctx.push();
      check();
    },
    presence: check,
    tv: base,
    player: (id) => ({ ...base(), mine: bids.get(id) ?? null }),
  };
};
export default asta;
