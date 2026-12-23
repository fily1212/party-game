import type { GameFactory } from '@/server/engine';
import { shuffle } from '@/lib/text';
import { PICCANTI, SITUAZIONI } from './content';

const piuProbabile: GameFactory = (ctx) => {
  const list = shuffle([...ctx.draw('probabile', SITUAZIONI, ctx.adult ? 4 : 7), ...(ctx.adult ? ctx.draw('probabile-18', PICCANTI, 3) : [])]);
  const score: Record<string, number> = {};
  const fame: Record<string, number> = {};
  let n = -1;
  let phase: 'vote' | 'show' = 'vote';
  let votes = new Map<string, string>();
  let tally: [string, number][] = [];

  const next = () => {
    n++;
    if (n >= list.length) {
      const top = ctx.players.reduce((a, b) => ((fame[b.id] || 0) > (fame[a.id] || 0) ? b : a));
      return ctx.finish(score, fame[top.id] ? `Il più indicato della serata: ${top.name}, ${fame[top.id]} voti.` : undefined);
    }
    phase = 'vote';
    votes = new Map();
    ctx.phase(25_000, show);
  };
  const show = () => {
    phase = 'show';
    const c: Record<string, number> = {};
    for (const v of votes.values()) c[v] = (c[v] || 0) + 1;
    tally = Object.entries(c).sort((a, b) => b[1] - a[1]);
    for (const [id, v] of tally) fame[id] = (fame[id] || 0) + v;
    const max = tally[0]?.[1] ?? 0;
    // Con un voto a testa non c'è nessuna maggioranza.
    if (max > 1) for (const [id, v] of votes) if (c[v] === max) score[id] = (score[id] || 0) + 2;
    ctx.phase(6500, next);
  };
  const check = () => {
    if (phase === 'vote' && ctx.online().every((p) => votes.has(p.id))) show();
  };
  next();
  const base = () => ({ n: n + 1, total: list.length, phase, q: list[n], done: [...votes.keys()], tally: phase === 'show' ? tally : [], votes: phase === 'show' ? [...votes] : [] });
  return {
    input(id, m) {
      if (phase !== 'vote' || votes.has(id) || !ctx.players.some((p) => p.id === m.id)) return;
      votes.set(id, m.id);
      ctx.push();
      check();
    },
    presence: check,
    tv: base,
    player: (id) => ({ ...base(), ids: ctx.players.map((p) => p.id), mine: votes.get(id) ?? null }),
  };
};
export default piuProbabile;
