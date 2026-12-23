import type { GameFactory } from '@/server/engine';
import { H, W, steer, type Body } from '../_shared/arena';

const TICK = 33;
const R = 36;
const RING = 410;
/** Il ring sparisce del tutto dopo questo tempo: la manche finisce sempre. */
const SHRINK = 42;
const ROUNDS = 3;

interface Wrestler extends Body { vx: number; vy: number; cool: number; dash: number; out: boolean }

const sumo: GameFactory = (ctx) => {
  const score: Record<string, number> = Object.fromEntries(ctx.players.map((p) => [p.id, 0]));
  let men: Wrestler[] = [];
  let n = 0;
  let phase: 'ready' | 'fight' | 'show' = 'ready';
  let t = 0;
  let ring = RING;
  let winner: string[] = [];

  const team = (id: string) => ctx.players.find((p) => p.id === id)!.team;
  const next = () => {
    n++;
    if (n > ROUNDS) return ctx.finish(score);
    const ids = ctx.online().map((p) => p.id);
    men = ids.map((id, i) => {
      const a = ((i + n * 0.37) / ids.length) * Math.PI * 2;
      return { id, x: W / 2 + Math.cos(a) * 270, y: H / 2 + Math.sin(a) * 270, jx: 0, jy: 0, vx: 0, vy: 0, cool: 0, dash: 0, out: false };
    });
    t = 0;
    ring = RING;
    winner = [];
    phase = 'ready';
    ctx.phase(3000, () => {
      phase = 'fight';
      ctx.phase((SHRINK + 1) * 1000, close);
    });
  };
  const close = () => {
    if (phase !== 'fight') return;
    phase = 'show';
    const left = men.filter((m) => !m.out);
    winner = left.map((m) => m.id);
    for (const m of left) score[m.id] += men.length + 1;
    ctx.phase(3500, next);
  };
  const drop = (m: Wrestler) => {
    m.out = true;
    // Un punto per ogni avversario già volato fuori prima di te.
    score[m.id] += men.filter((o) => o.out).length - 1;
    ctx.emitTv('out');
    ctx.emitPlayer(m.id, 'out');
    ctx.push();
  };
  const check = () => {
    const left = men.filter((m) => !m.out);
    if (phase === 'fight' && (left.length <= 1 || (ctx.teams && new Set(left.map((m) => team(m.id))).size === 1))) close();
  };

  const physics = (dt: number) => {
    t += dt;
    ring = RING * Math.max(0, 1 - Math.max(0, t - 6) / (SHRINK - 6));
    const live = men.filter((m) => !m.out);
    for (const m of live) {
      m.cool = Math.max(0, m.cool - dt);
      m.dash = Math.max(0, m.dash - dt);
      m.vx += m.jx * 1250 * dt;
      m.vy += m.jy * 1250 * dt;
      const drag = Math.exp(-2.6 * dt);
      m.vx *= drag;
      m.vy *= drag;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
    }
    for (let i = 0; i < live.length; i++)
      for (let j = i + 1; j < live.length; j++) {
        const [a, b] = [live[i], live[j]];
        const dx = b.x - a.x || 0.01;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        if (d >= R * 2) continue;
        const [nx, ny] = [dx / d, dy / d];
        const gap = (R * 2 - d) / 2;
        a.x -= nx * gap;
        a.y -= ny * gap;
        b.x += nx * gap;
        b.y += ny * gap;
        const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (rel <= 0) continue;
        // Chi carica rinuncia a poco e dà molto.
        const [pa, pb] = [a.dash ? 1.7 : 1, b.dash ? 1.7 : 1];
        const hit = rel * 1.05;
        a.vx -= (nx * hit * pb) / pa;
        a.vy -= (ny * hit * pb) / pa;
        b.vx += (nx * hit * pa) / pb;
        b.vy += (ny * hit * pa) / pb;
        if (rel > 250) ctx.emitTv('hit');
      }
    for (const m of live) if (Math.hypot(m.x - W / 2, m.y - H / 2) > ring + 6) drop(m);
    check();
  };
  next();
  ctx.every(TICK, () => {
    if (phase === 'fight') physics(TICK / 1000);
    ctx.pushTv();
  });

  const r = Math.round;
  return {
    input(id, m) {
      const b = men.find((x) => x.id === id);
      if (!b || b.out) return;
      if (m.t === 'm') steer(b, m);
      if (m.t === 'dash' && phase === 'fight' && b.cool === 0) {
        const v = Math.hypot(b.jx, b.jy);
        if (!v) return;
        b.vx += (b.jx / v) * 560;
        b.vy += (b.jy / v) * 560;
        b.dash = 0.35;
        b.cool = 1.8;
      }
    },
    presence() {
      for (const p of ctx.players) if (!p.connected) for (const m of men) if (m.id === p.id && !m.out) m.out = true;
      check();
    },
    tv: () => ({ n, total: ROUNDS, phase, ring: r(ring), winner, score, men: men.map((m) => [m.id, r(m.x), r(m.y), m.out ? 1 : 0, m.dash ? 1 : 0]) }),
    player: (id) => ({ n, phase, out: men.find((m) => m.id === id)?.out ?? true, won: winner.includes(id) }),
  };
};
export default sumo;
