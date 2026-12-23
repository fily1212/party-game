import type { GameFactory } from '@/server/engine';
import { LEVELS } from './levels';
import { World } from './sim';

const LEVEL_MS = 120_000;
const TICK = 33;

const trasloco: GameFactory = (ctx) => {
  let w = new World(0, ctx.online().map((p) => p.id));
  let phase: 'ready' | 'play' | 'show' = 'ready';
  let won = false;
  let delivered = 0;
  let bonus = 0;

  const start = (i: number) => {
    // Chi si è ricollegato torna in fila dal piano successivo.
    if (i) w = new World(i, ctx.online().map((p) => p.id), w.men);
    phase = 'ready';
    ctx.phase(3500, () => {
      phase = 'play';
      ctx.phase(LEVEL_MS, () => end(false));
    });
  };
  const end = (ok: boolean) => {
    won = ok;
    if (ok) {
      delivered++;
      bonus += 60 + Math.round((40 * ctx.left()) / LEVEL_MS);
    }
    phase = 'show';
    ctx.phase(4500, () => {
      if (w.index + 1 < LEVELS.length && ctx.online().length) return start(w.index + 1);
      // La consegna è di tutti; monete e spinte distinguono chi si è dato da fare.
      const raw = Object.fromEntries(ctx.players.map((p) => {
        const m = w.men.find((x) => x.id === p.id);
        return [p.id, m ? 10 + bonus + m.coins * 6 + Math.min(40, m.push) - Math.min(8, m.falls) : 0];
      }));
      ctx.finish(raw, delivered === LEVELS.length ? 'Trasloco completato: tutto consegnato!' : `Consegnati ${delivered} mobili su ${LEVELS.length}.`);
    });
  };
  start(0);

  ctx.every(TICK, () => {
    if (phase === 'play') {
      // Due passi corti: nessuno attraversa un pavimento per la troppa velocità.
      w.step(TICK / 2000);
      w.step(TICK / 2000);
      for (const e of w.events.splice(0)) {
        ctx.emitTv(e.name);
        if (e.id) ctx.emitPlayer(e.id, e.name);
      }
      if (w.done) end(true);
    }
    ctx.pushTv();
  });

  const r = Math.round;
  return {
    input(id, m) {
      const p = w.men.find((x) => x.id === id);
      if (!p) return;
      if (m.t === 'k' && (m.d === -1 || m.d === 0 || m.d === 1)) p.d = m.d;
      if (m.t === 'j' && phase === 'play') p.want = 0.12;
    },
    presence() {
      const on = ctx.online();
      for (const p of [...w.men]) if (!on.some((o) => o.id === p.id)) w.remove(p.id);
    },
    tv: () => ({
      lv: w.index, phase, won,
      men: w.men.map((p) => [p.id, r(p.x), r(p.y), p.d, p.ground ? 1 : 0, p.coins]),
      cargo: [r(w.cargo.x), r(w.cargo.y), w.pushing, w.need()],
      open: [...w.opened],
      coins: [...w.coins],
      plates: w.level.switches.filter((s) => s.kind === 'pedana').map((s) => [s.id, w.plate(s.id).here, w.plate(s.id).need]),
    }),
    player: (id) => ({ phase, won, lv: w.index, in: w.men.some((p) => p.id === id) }),
  };
};
export default trasloco;
