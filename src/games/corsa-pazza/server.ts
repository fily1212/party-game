import type { GameFactory } from '@/server/engine';
import { H, W, near, spawn, steer, step } from '../_shared/arena';

const R = 34;
const TICK = 40;

const corsa: GameFactory = (ctx) => {
  const cars = spawn(ctx.players.map((p) => p.id)).map((b) => ({ ...b, n: 0, stun: 0, dash: 0, cool: 0 }));
  const rnd = (m: number) => m + Math.random();
  let uid = 0;
  const coin = () => ({ k: uid++, x: 60 + rnd(0) * (W - 120), y: 60 + rnd(0) * (H - 120), v: Math.random() < 0.12 ? 5 : 1 });
  const coins = Array.from({ length: 9 + ctx.players.length * 2 }, coin);
  const balls = Array.from({ length: Math.min(6, 2 + Math.ceil(ctx.players.length / 3)) }, (_, i) => {
    const a = Math.random() * 6.28;
    return { x: W / 2, y: H / 2, vx: Math.cos(a) * (230 + i * 35), vy: Math.sin(a) * (230 + i * 35) };
  });
  let live = false;
  const START = 3000;

  ctx.phase(START, () => {
    live = true;
    ctx.phase(60_000, () => {
      live = false;
      ctx.pushTv();
      const raw = Object.fromEntries(cars.map((c) => [c.id, c.n]));
      const best = [...cars].sort((a, b) => b.n - a.n)[0];
      ctx.after(1500, () => ctx.finish(raw, `Bottino migliore: ${best.n} monete.`));
    });
  });

  ctx.every(TICK, () => {
    const dt = TICK / 1000;
    if (live) {
      for (const b of balls) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.x < 40 || b.x > W - 40) (b.vx = -b.vx), (b.x = Math.max(40, Math.min(W - 40, b.x)));
        if (b.y < 40 || b.y > H - 40) (b.vy = -b.vy), (b.y = Math.max(40, Math.min(H - 40, b.y)));
      }
      for (const c of cars) {
        c.cool = Math.max(0, c.cool - dt);
        c.dash = Math.max(0, c.dash - dt);
        if (c.stun > 0) {
          c.stun = Math.max(0, c.stun - dt);
          continue;
        }
        step(c, c.dash ? 900 : 370, dt, R);
        for (let i = 0; i < coins.length; i++) {
          if (near(c, coins[i], R + 20)) {
            c.n += coins[i].v;
            ctx.emitTv('coin');
            ctx.emitPlayer(c.id, 'got', { n: c.n });
            coins[i] = coin();
          }
        }
        for (const b of balls) {
          if (c.stun === 0 && near(c, b, R + 36)) {
            c.n = Math.max(0, c.n - 3);
            c.stun = 1.3;
            ctx.emitTv('ouch');
            ctx.emitPlayer(c.id, 'ouch', { n: c.n });
          }
        }
        if (c.dash)
          for (const o of cars) {
            const enemy = !ctx.teams || ctx.players.find((p) => p.id === o.id)!.team !== ctx.players.find((p) => p.id === c.id)!.team;
            if (o !== c && enemy && o.stun === 0 && near(c, o, R * 2)) {
              const loot = Math.min(3, o.n);
              o.n -= loot;
              c.n += loot;
              o.stun = 0.8;
              c.dash = 0;
              ctx.emitTv('ouch');
              ctx.emitPlayer(o.id, 'ouch', { n: o.n });
              ctx.emitPlayer(c.id, 'got', { n: c.n });
            }
          }
      }
    }
    ctx.pushTv();
  });

  const r = Math.round;
  return {
    input(id, m) {
      const c = cars.find((x) => x.id === id)!;
      if (m.t === 'm') steer(c, m);
      if (m.t === 'dash' && live && c.cool === 0 && c.stun === 0) {
        c.dash = 0.28;
        c.cool = 2.2;
      }
    },
    tv: () => ({
      live,
      cars: cars.map((c) => [c.id, r(c.x), r(c.y), c.n, c.stun > 0 ? 1 : 0, c.dash > 0 ? 1 : 0]),
      coins: coins.map((c) => [r(c.x), r(c.y), c.v]),
      balls: balls.map((b) => [r(b.x), r(b.y)]),
    }),
    player: (id) => ({ live, n: cars.find((c) => c.id === id)!.n }),
  };
};
export default corsa;
