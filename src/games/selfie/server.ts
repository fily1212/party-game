import type { GameFactory } from '@/server/engine';
import { shuffle } from '@/lib/text';
import { PICCANTI, TEMI } from './content';

const selfie: GameFactory = (ctx) => {
  const list = shuffle([...ctx.draw('selfie', TEMI, ctx.adult ? 2 : 3), ...(ctx.adult ? ctx.draw('selfie-18', PICCANTI, 1) : [])]);
  const score: Record<string, number> = {};
  let n = -1;
  let phase: 'shoot' | 'vote' | 'show' = 'shoot';
  let shots = new Map<string, string>();
  let votes = new Map<string, string>();

  const next = () => {
    n++;
    shots = new Map();
    votes = new Map();
    if (n >= list.length) return ctx.finish(score);
    phase = 'shoot';
    ctx.phase(45_000, toVote);
  };
  const toVote = () => {
    if (shots.size < 2) return show();
    phase = 'vote';
    ctx.phase(30_000, show);
  };
  const show = () => {
    phase = 'show';
    const c = [...shots.keys()].map((id) => [id, [...votes.values()].filter((v) => v === id).length] as const);
    const top = Math.max(0, ...c.map((x) => x[1]));
    for (const [id, v] of c) score[id] = (score[id] || 0) + 1 + v * 2 + (v === top && top > 0 ? 2 : 0);
    ctx.phase(9000, next);
  };
  const check = () => {
    if (phase === 'shoot' && ctx.online().every((p) => shots.has(p.id))) toVote();
    else if (phase === 'vote' && ctx.online().every((p) => votes.has(p.id))) show();
  };
  next();
  const base = () => ({ n: n + 1, total: list.length, phase, q: list[n], done: phase === 'shoot' ? [...shots.keys()] : [...votes.keys()] });
  return {
    input(id, m) {
      if (phase === 'shoot' && m.t === 'shot') {
        if (typeof m.img !== 'string' || m.img.length > 60_000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(m.img)) return;
        shots.set(id, m.img);
      } else if (phase === 'vote' && m.t === 'vote' && !votes.has(id) && m.id !== id && shots.has(m.id)) votes.set(id, m.id);
      else return;
      ctx.push();
      check();
    },
    presence: check,
    tv: () => ({
      ...base(),
      // Le foto escono solo al momento del voto, tutte insieme.
      shots: phase === 'shoot' ? [] : [...shots].map(([id, img]) => ({ id, img, votes: phase === 'show' ? [...votes].filter(([, v]) => v === id).map(([by]) => by) : [] })),
    }),
    player: (id) => ({ ...base(), sent: shots.has(id), ids: phase === 'vote' ? [...shots.keys()] : [], mine: votes.get(id) ?? null, got: phase === 'show' ? [...votes.values()].filter((v) => v === id).length : 0 }),
  };
};
export default selfie;
