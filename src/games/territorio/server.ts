import type { GameFactory } from '@/server/engine';
import { H, W, near, spawn, steer, step } from '../_shared/arena';

const CELL = 25;
const COLS = W / CELL;
const ROWS = H / CELL;
const TICK = 40;

const territorio: GameFactory = (ctx) => {
  const men = spawn(ctx.players.map((p) => p.id)).map((b) => ({ ...b, fast: 0 }));
  /** 0 = vuoto, altrimenti indice+1 della squadra o del giocatore. */
  const grid = new Uint8Array(COLS * ROWS);
  const owner = (id: string) => (ctx.teams ? ctx.players.find((p) => p.id === id)!.team : ctx.players.findIndex((p) => p.id === id)) + 1;
  const gifts: { x: number; y: number; kind: 'boom' | 'fast' }[] = [];
  let live = false;
  let tick = 0;

  const paint = (x: number, y: number, r: number, who: number) => {
    for (let cy = Math.max(0, Math.floor((y - r) / CELL)); cy <= Math.min(ROWS - 1, Math.floor((y + r) / CELL)); cy++)
      for (let cx = Math.max(0, Math.floor((x - r) / CELL)); cx <= Math.min(COLS - 1, Math.floor((x + r) / CELL)); cx++)
        if (Math.hypot(cx * CELL + CELL / 2 - x, cy * CELL + CELL / 2 - y) <= r) grid[cy * COLS + cx] = who;
  };
  const count = () => {
    const c: Record<number, number> = {};
    for (const v of grid) if (v) c[v] = (c[v] || 0) + 1;
    return c;
  };

  ctx.phase(3000, () => {
    live = true;
    ctx.phase(70_000, () => {
      live = false;
      ctx.pushTv();
      const c = count();
      const raw = Object.fromEntries(ctx.players.map((p) => [p.id, c[owner(p.id)] || 0]));
      const best = Math.max(...Object.values(raw));
      ctx.after(2500, () => ctx.finish(raw, `Il territorio più grande copre il ${Math.round((best / grid.length) * 100)}% del campo.`));
    });
  });

  ctx.every(TICK, () => {
    tick++;
    if (live) {
      if (tick % 100 === 0 && gifts.length < 4)
        gifts.push({ x: 80 + Math.random() * (W - 160), y: 80 + Math.random() * (H - 160), kind: Math.random() < 0.6 ? 'boom' : 'fast' });
      for (const m of men) {
        m.fast = Math.max(0, m.fast - TICK / 1000);
        step(m, m.fast ? 560 : 340, TICK / 1000, 30);
        paint(m.x, m.y, 44, owner(m.id));
        for (let i = gifts.length - 1; i >= 0; i--) {
          if (!near(m, gifts[i], 62)) continue;
          if (gifts[i].kind === 'boom') paint(m.x, m.y, 210, owner(m.id));
          else m.fast = 5;
          ctx.emitTv(gifts[i].kind);
          ctx.emitPlayer(m.id, 'gift');
          gifts.splice(i, 1);
        }
      }
    }
    ctx.pushTv();
  });

  return {
    input(id, m) {
      if (m.t === 'm') steer(men.find((x) => x.id === id)!, m);
    },
    tv: () => ({
      live,
      order: ctx.players.map((p) => p.id),
      men: men.map((m) => [m.id, Math.round(m.x), Math.round(m.y), m.fast > 0 ? 1 : 0]),
      gifts: gifts.map((g) => [Math.round(g.x), Math.round(g.y), g.kind]),
      // La griglia pesa: parte tre volte meno spesso delle posizioni.
      grid: tick % 3 === 0 || !live ? String.fromCharCode(...Array.from(grid, (v) => 48 + v)) : undefined,
      count: count(),
    }),
    player: () => ({ live }),
  };
};
export default territorio;
