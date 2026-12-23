import type { GameFactory } from '@/server/engine';

const START = 3;
const MAX = 14;

const sequenza: GameFactory = (ctx) => {
  const score: Record<string, number> = Object.fromEntries(ctx.players.map((p) => [p.id, 0]));
  const seq: number[] = Array.from({ length: START - 1 }, () => Math.floor(Math.random() * 4));
  let phase: 'watch' | 'play' | 'show' = 'watch';
  let alive = new Set(ctx.players.map((p) => p.id));
  let pos = new Map<string, number>();
  let lost: string[] = [];

  const step = () => Math.max(420, 760 - seq.length * 30);
  const next = () => {
    if (seq.length >= MAX || alive.size < 2) return end();
    seq.push(Math.floor(Math.random() * 4));
    pos = new Map();
    lost = [];
    phase = 'watch';
    ctx.phase(1200 + seq.length * step(), () => {
      phase = 'play';
      ctx.phase(3000 + seq.length * 1000, close);
    });
  };
  const close = () => {
    for (const id of [...alive]) {
      if (pos.get(id) === seq.length) score[id]++;
      else if (!lost.includes(id)) lost.push(id);
    }
    lost.forEach((id) => alive.delete(id));
    phase = 'show';
    ctx.phase(3200, next);
  };
  const end = () => {
    const best = Math.max(...Object.values(score));
    ctx.finish(score, best ? `Sequenza più lunga ricordata: ${START + best - 1} colori.` : 'Nessuno ha superato la prima sequenza.');
  };
  const check = () => {
    if (phase === 'play' && ctx.online().filter((p) => alive.has(p.id)).every((p) => lost.includes(p.id) || pos.get(p.id) === seq.length)) close();
  };
  next();
  return {
    input(id, m) {
      if (phase !== 'play' || !alive.has(id) || lost.includes(id) || !Number.isInteger(m.c)) return;
      const i = pos.get(id) ?? 0;
      if (i >= seq.length || m.i !== i) return;
      if (m.c === seq[i]) pos.set(id, i + 1);
      else {
        lost.push(id);
        ctx.emitPlayer(id, 'wrong');
      }
      ctx.push();
      check();
    },
    presence: check,
    tv: () => ({ phase, len: seq.length, step: step(), seq: phase === 'play' ? null : seq, alive: [...alive], lost, done: [...pos].filter(([, i]) => i === seq.length).map(([id]) => id) }),
    // La sequenza sta solo in TV: sul telefono sarebbe un suggerimento.
    player: (id) => ({ phase, len: seq.length, i: pos.get(id) ?? 0, alive: alive.has(id), lost: lost.includes(id), score: score[id] }),
  };
};
export default sequenza;
