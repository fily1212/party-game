import type { GameFactory } from '@/server/engine';
import { pick, shuffle } from '@/lib/text';
import { MAZZI } from './content';

const obbligoVerita: GameFactory = (ctx) => {
  const decks = MAZZI.filter((d) => ctx.adult || !d.adult);
  let chosen = [decks[0].id];
  const score: Record<string, number> = Object.fromEntries(ctx.players.map((p) => [p.id, 0]));
  const order = shuffle(ctx.players).map((p) => p.id);
  let phase: 'setup' | 'choose' | 'act' | 'show' | 'round' = 'setup';
  let i = -1;
  let kind: 'obbligo' | 'verita' = 'verita';
  let text = '';
  let votes = new Map<string, boolean>();

  const on = (id: string) => ctx.players.find((p) => p.id === id)!.connected;
  const star = () => order[Math.max(0, i)];
  const deal = () => {
    const d = pick(decks.filter((x) => chosen.includes(x.id)));
    text = ctx.draw(`ov-${d.id}-${kind}`, d[kind], 1)[0];
  };
  const turn = () => {
    i++;
    while (i < order.length && !on(order[i])) i++;
    votes = new Map();
    text = '';
    phase = i < order.length ? 'choose' : 'round';
    if (phase === 'round') i = order.length - 1;
  };
  const show = () => {
    phase = 'show';
    const up = [...votes.values()].filter(Boolean).length;
    if (votes.size) score[star()] += Math.round((up / votes.size) * 10);
  };
  const check = () => {
    const judges = ctx.online().filter((p) => p.id !== star());
    if (phase === 'act' && judges.length && judges.every((p) => votes.has(p.id))) show();
  };
  const view = () => ({
    phase, chosen, captain: ctx.captain(), star: star(), kind, text, score, done: [...votes.keys()],
    up: phase === 'show' ? [...votes.values()].filter(Boolean).length : 0,
    decks: decks.map(({ id, name, icon, adult }) => ({ id, name, icon, adult: !!adult })),
  });

  return {
    input(id, m) {
      const boss = id === ctx.captain();
      if (m.t === 'end' && boss) return ctx.finish(score);
      if (phase === 'setup' || phase === 'round') {
        if (!boss) return;
        if (m.t === 'deck' && decks.some((d) => d.id === m.id)) {
          const next = chosen.includes(m.id) ? chosen.filter((x) => x !== m.id) : [...chosen, m.id];
          if (next.length) chosen = next;
        } else if (m.t === 'go') {
          i = -1;
          turn();
        } else return;
      } else if (phase === 'choose') {
        if (id !== star() || m.t !== 'pick' || (m.v !== 'obbligo' && m.v !== 'verita')) return;
        kind = m.v;
        phase = 'act';
        deal();
      } else if (phase === 'act') {
        if (m.t === 'swap' && id === star()) {
          votes = new Map();
          deal();
        } else if (m.t === 'vote' && id !== star() && !votes.has(id) && typeof m.v === 'boolean') {
          votes.set(id, m.v);
          check();
        } else return;
      } else if (m.t === 'next' && (id === star() || boss)) turn();
      else return;
      ctx.push();
    },
    presence() {
      if ((phase === 'choose' || phase === 'act') && !on(star())) turn();
      else check();
    },
    tv: view,
    player: (id) => ({ ...view(), voted: votes.has(id) }),
  };
};
export default obbligoVerita;
