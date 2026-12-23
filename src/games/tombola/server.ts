import type { GameFactory } from '@/server/engine';
import { shuffle } from '@/lib/text';
import { makeCard } from './card';
import { SMORFIA, SPINTA } from './content';

const PREMI = [
  { name: 'Ambo', n: 2, pts: 2 }, { name: 'Terna', n: 3, pts: 3 }, { name: 'Quaterna', n: 4, pts: 4 },
  { name: 'Cinquina', n: 5, pts: 6 }, { name: 'Tombola', n: 15, pts: 12 },
];

const tombola: GameFactory = (ctx) => {
  const bag = shuffle(Array.from({ length: 90 }, (_, i) => i + 1));
  const cards = new Map(ctx.players.map((p) => [p.id, makeCard()]));
  const marks = new Map(ctx.players.map((p) => [p.id, new Set<number>()]));
  const winners: string[][] = PREMI.map(() => []);
  const score: Record<string, number> = {};
  let out: number[] = [];
  let prize = 0;
  let over = false;

  const draw = () => {
    // Il premio appena vinto si chiude all'estrazione dopo: chi l'ha fatto con lo stesso numero lo divide.
    if (winners[prize].length) prize++;
    if (out.length === 90) return end();
    out = [...out, bag[out.length]];
    // Verso la fine si aspetta un numero solo: si va più spediti.
    ctx.phase(out.length === 90 ? 12_000 : prize >= 4 ? 3000 : 4200, draw);
  };
  const end = () => {
    if (over) return;
    over = true;
    winners.forEach((w, i) => w.forEach((id) => (score[id] = (score[id] || 0) + PREMI[i].pts / w.length)));
    const w = winners[4].map((id) => ctx.players.find((p) => p.id === id)!.name);
    ctx.phase(4000, () => ctx.finish(score, w.length ? `Tombola di ${w.join(' e ')}!` : 'Nessuno ha fatto tombola.'));
  };
  ctx.phase(4000, draw);

  const base = () => {
    const last = out[out.length - 1] ?? null;
    return {
      last, count: out.length, over, prize,
      smorfia: last ? (ctx.adult && SPINTA[last]) || SMORFIA[last] : null,
      prizes: PREMI.map((p, i) => ({ name: p.name, winners: winners[i] })),
    };
  };
  return {
    input(id, m) {
      if (over || m.t !== 'm' || !out.includes(m.n)) return;
      const row = cards.get(id)!.find((r) => r.includes(m.n));
      const mine = marks.get(id)!;
      if (!row || mine.has(m.n)) return;
      mine.add(m.n);
      const p = PREMI[prize];
      const got = p.n === 15 ? mine.size : row.filter((n) => n && mine.has(n)).length;
      if (got >= p.n && !winners[prize].includes(id)) {
        winners[prize].push(id);
        ctx.emitTv('prize');
        ctx.emitPlayer(id, 'prize');
        // Due secondi per chi ha lo stesso numero, poi si chiude.
        if (prize === 4) ctx.phase(2500, end);
      }
      ctx.push();
    },
    tv: () => ({ ...base(), out }),
    player: (id) => ({ ...base(), out, card: cards.get(id), marks: [...marks.get(id)!] }),
  };
};
export default tombola;
