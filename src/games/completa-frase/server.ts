import type { GameFactory } from '@/server/engine';
import { clean, shuffle } from '@/lib/text';
import { ADULTI, FRASI } from './content';

const completa: GameFactory = (ctx) => {
  const list = shuffle([...ctx.draw('frasi', FRASI, ctx.adult ? 1 : 3), ...(ctx.adult ? ctx.draw('frasi-18', ADULTI, 2) : [])]);
  const score: Record<string, number> = {};
  let n = -1;
  let phase: 'write' | 'vote' | 'show' = 'write';
  let texts = new Map<string, string>();
  let cards: { by: string; text: string }[] = [];
  let votes = new Map<string, number>();

  const next = () => {
    n++;
    if (n >= list.length) return ctx.finish(score);
    phase = 'write';
    texts = new Map();
    votes = new Map();
    cards = [];
    ctx.phase(70_000, toVote);
  };
  const toVote = () => {
    cards = shuffle([...texts].map(([by, text]) => ({ by, text })));
    if (cards.length < 2) return show();
    phase = 'vote';
    ctx.phase(20_000 + cards.length * 3000, show);
  };
  const show = () => {
    phase = 'show';
    const c = cards.map((_, i) => [...votes.values()].filter((v) => v === i).length);
    const top = Math.max(0, ...c);
    cards.forEach((k, i) => (score[k.by] = (score[k.by] || 0) + c[i] * 2 + (c[i] === top && top > 0 ? 2 : 0)));
    ctx.phase(10_000, next);
  };
  const check = () => {
    if (phase === 'write' && ctx.online().every((p) => texts.has(p.id))) toVote();
    else if (phase === 'vote' && ctx.online().every((p) => votes.has(p.id))) show();
  };
  next();
  const base = () => ({
    n: n + 1, total: list.length, phase, q: list[n],
    done: phase === 'write' ? [...texts.keys()] : [...votes.keys()],
    cards: cards.map((c, i) => ({ text: c.text, ...(phase === 'show' ? { by: c.by, votes: [...votes].filter(([, v]) => v === i).map(([id]) => id) } : {}) })),
  });
  return {
    input(id, m) {
      if (phase === 'write' && m.t === 'text' && !texts.has(id)) {
        const t = clean(m.text, 80);
        if (!t) return;
        texts.set(id, t);
      } else if (phase === 'vote' && m.t === 'vote' && !votes.has(id) && cards[m.i] && cards[m.i].by !== id) votes.set(id, m.i);
      else return;
      ctx.push();
      check();
    },
    presence: check,
    tv: base,
    player: (id) => ({ ...base(), sent: texts.get(id) ?? null, own: cards.findIndex((c) => c.by === id), mine: votes.get(id) ?? null }),
  };
};
export default completa;
