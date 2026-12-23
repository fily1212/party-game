import type { GameFactory } from '@/server/engine';
import { num } from '@/lib/text';

const TICK = 100;

const champagne: GameFactory = (ctx) => {
  const force = new Map<string, { v: number; at: number }>();
  const effort: Record<string, number> = {};
  const wins: [number, number] = [0, 0];
  let press: [number, number] = [0, 0];
  let n = 0;
  let phase: 'ready' | 'shake' | 'still' | 'pop' = 'ready';
  let winner: number | null = null;
  let cancel: (() => void)[] = [];

  const round = () => {
    if (wins[0] === 2 || wins[1] === 2 || n >= 3) {
      const w = wins[0] === wins[1] ? null : wins[0] > wins[1] ? 0 : 1;
      const top = Math.max(1, ...Object.values(effort));
      return ctx.finish(
        Object.fromEntries(ctx.players.map((p) => [p.id, (p.team === w ? 70 : 25) + (30 * (effort[p.id] || 0)) / top])),
        w === null ? 'Pareggio, si brinda tutti.' : `Brindano i ${['Rossi', 'Blu'][w]}!`,
      );
    }
    n++;
    press = [0, 0];
    winner = null;
    phase = 'ready';
    ctx.phase(3000, () => {
      phase = 'shake';
      ctx.phase(40_000, () => pop(press[0] === press[1] ? null : press[0] > press[1] ? 0 : 1));
      plan();
    });
  };
  /** Alterna scosse e pause a sorpresa. */
  const plan = () => {
    cancel.push(ctx.after(4000 + Math.random() * 4500, () => {
      phase = 'still';
      ctx.emitTv('still');
      ctx.push();
      cancel.push(ctx.after(2200, () => {
        phase = 'shake';
        ctx.push();
        plan();
      }));
    }));
  };
  const pop = (w: number | null) => {
    cancel.forEach((f) => f());
    cancel = [];
    phase = 'pop';
    winner = w;
    if (w !== null) wins[w]++;
    ctx.emitTv('pop');
    ctx.phase(4500, round);
  };
  round();
  let grace = 0;
  ctx.every(TICK, () => {
    if (phase !== 'shake' && phase !== 'still') return;
    grace = phase === 'still' ? grace + TICK : 0;
    for (const t of [0, 1] as const) {
      const team = ctx.online().filter((p) => p.team === t);
      if (!team.length) continue;
      let sum = 0;
      for (const p of team) {
        const f = force.get(p.id);
        const v = f && ctx.now() - f.at < 700 ? f.v : 0;
        sum += v;
        if (phase === 'shake') effort[p.id] = (effort[p.id] || 0) + v;
      }
      const mean = sum / team.length;
      // Mezzo secondo di tolleranza per accorgersi del "fermi".
      if (phase === 'shake') press[t] += mean * 0.95 - 0.06;
      else if (grace > 500) press[t] -= mean * 2.6;
      press[t] = Math.max(0, Math.min(100, press[t]));
    }
    ctx.pushTv();
    if (press[0] >= 100 || press[1] >= 100) pop(press[0] === press[1] ? null : press[0] > press[1] ? 0 : 1);
  });

  return {
    input(id, m) {
      const v = num(m.v, 0, 1);
      if (v !== null) force.set(id, { v, at: ctx.now() });
    },
    tv: () => ({ n, phase, press, wins, winner, teams: [0, 1].map((t) => ctx.players.filter((p) => p.team === t).map((p) => p.id)) }),
    player: () => ({ n, phase, winner }),
  };
};
export default champagne;
