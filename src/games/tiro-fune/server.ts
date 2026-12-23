import type { GameFactory } from '@/server/engine';
import { num } from '@/lib/text';

const DURATION = 45_000;

/** Un battito ogni 850 ms all'inizio, sempre più fitto fino a 430 ms. */
function makeBeats(start: number): number[] {
  const beats: number[] = [];
  let t = start + 3000;
  let gap = 850;
  while (t < start + 3000 + DURATION) {
    beats.push(Math.round(t));
    t += gap;
    gap = Math.max(430, gap * 0.985);
  }
  return beats;
}

const tiroFune: GameFactory = (ctx) => {
  const beats = makeBeats(ctx.now());
  const used = new Map(ctx.players.map((p) => [p.id, new Set<number>()]));
  const stats = new Map(ctx.players.map((p) => [p.id, { good: 0, taps: 0, combo: 0 }]));
  let rope = 0; // -100 vincono i Rossi, +100 i Blu
  let over = false;

  const end = () => {
    if (over) return;
    over = true;
    const win = rope < 0 ? 0 : rope > 0 ? 1 : null;
    const raw: Record<string, number> = {};
    for (const p of ctx.players) {
      const s = stats.get(p.id)!;
      raw[p.id] = (p.team === win ? 70 : 20) + (s.taps ? (30 * s.good) / Math.max(s.taps, beats.length * 0.6) : 0);
    }
    ctx.pushTv();
    ctx.after(2500, () => ctx.finish(raw, win === null ? 'Pareggio! La fune non si è mossa.' : `Vincono i ${['Rossi', 'Blu'][win]}!`));
  };

  ctx.phase(3000 + DURATION, end);
  return {
    input(id, m) {
      if (m.t !== 'tap' || over) return;
      const at = num(m.at, ctx.now() - 350, ctx.now() + 50);
      if (at === null) return;
      const p = ctx.players.find((x) => x.id === id)!;
      const s = stats.get(id)!;
      let i = 0;
      for (let k = 1; k < beats.length; k++) if (Math.abs(beats[k] - at) < Math.abs(beats[i] - at)) i = k;
      const off = Math.abs(beats[i] - at);
      const again = used.get(id)!.has(i);
      s.taps++;
      let q = -1;
      if (!again && off < 80) q = 3;
      else if (!again && off < 160) q = 1.5;
      if (q > 0) {
        used.get(id)!.add(i);
        s.good++;
        s.combo++;
      } else s.combo = 0;
      // La forza si divide per il numero di compagni: squadre dispari restano alla pari.
      const mates = ctx.online().filter((x) => x.team === p.team).length || 1;
      rope += ((p.team === 0 ? -1 : 1) * q * 2.2) / mates;
      rope = Math.max(-100, Math.min(100, rope));
      ctx.emitPlayer(id, 'hit', { q, combo: s.combo });
      ctx.emitTv('pull', { id, q });
      ctx.pushTv();
      if (Math.abs(rope) >= 100) end();
    },
    tv: () => ({ rope, beats, over, a: ctx.players.filter((p) => p.team === 0).map((p) => p.id), b: ctx.players.filter((p) => p.team === 1).map((p) => p.id) }),
    player: () => ({ beats }),
  };
};
export default tiroFune;
