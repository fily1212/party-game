import type { GameFactory } from '@/server/engine';
import { clean, distance, normalize, shuffle } from '@/lib/text';
import { ADULTI, FATTI, type Fatto } from './content';

interface Option { text: string; by: string[]; truth: boolean }

const bugiardo: GameFactory = (ctx) => {
  const facts: Fatto[] = shuffle([...ctx.draw('bugiardo', FATTI, ctx.adult ? 2 : 4), ...(ctx.adult ? ctx.draw('bugiardo-18', ADULTI, 2) : [])]);
  const score: Record<string, number> = {};
  let n = -1;
  let phase: 'write' | 'vote' | 'show' = 'write';
  let lies = new Map<string, string>();
  let votes = new Map<string, number>();
  let options: Option[] = [];

  const next = () => {
    n++;
    if (n >= facts.length) return ctx.finish(score);
    phase = 'write';
    lies = new Map();
    votes = new Map();
    options = [];
    ctx.phase(60_000, toVote);
  };
  const toVote = () => {
    const f = facts[n];
    options = [{ text: f.a, by: [], truth: true }];
    for (const [id, text] of lies) {
      const same = options.find((o) => normalize(o.text) === normalize(text));
      if (same) same.by.push(id);
      else options.push({ text, by: [id], truth: false });
    }
    // In pochi al tavolo le bugie del gioco rendono la scelta meno ovvia.
    for (const text of shuffle(f.finte)) {
      if (options.length >= Math.max(4, ctx.players.length + 1)) break;
      if (!options.some((o) => normalize(o.text) === normalize(text))) options.push({ text, by: [], truth: false });
    }
    options = shuffle(options);
    phase = 'vote';
    ctx.phase(35_000, show);
  };
  const show = () => {
    phase = 'show';
    for (const [id, i] of votes) {
      if (options[i].truth) score[id] = (score[id] || 0) + 3;
      for (const liar of options[i].by) score[liar] = (score[liar] || 0) + 2;
    }
    ctx.phase(10_000, next);
  };
  const check = () => {
    if (phase === 'write' && ctx.online().every((p) => lies.has(p.id))) toVote();
    else if (phase === 'vote' && ctx.online().every((p) => votes.has(p.id))) show();
  };
  next();

  const base = () => ({
    n: n + 1, total: facts.length, phase, q: facts[n]?.q,
    done: phase === 'write' ? [...lies.keys()] : [...votes.keys()],
    options: options.map((o, i) => ({
      text: o.text,
      ...(phase === 'show' ? { by: o.by, truth: o.truth, votes: [...votes].filter(([, v]) => v === i).map(([id]) => id) } : {}),
    })),
  });
  return {
    input(id, m) {
      if (phase === 'write' && m.t === 'lie' && !lies.has(id)) {
        const text = clean(m.text, 40).toLowerCase();
        if (!text) return;
        if (distance(normalize(text), normalize(facts[n].a)) <= 1) return ctx.emitPlayer(id, 'truth');
        lies.set(id, text);
      } else if (phase === 'vote' && m.t === 'vote' && !votes.has(id) && options[m.i] && !options[m.i].by.includes(id)) {
        votes.set(id, m.i);
      } else return;
      ctx.push();
      check();
    },
    presence: check,
    tv: base,
    player: (id) => ({ ...base(), own: options.findIndex((o) => o.by.includes(id)), mine: votes.get(id) ?? null, sent: lies.get(id) ?? null }),
  };
};
export default bugiardo;
