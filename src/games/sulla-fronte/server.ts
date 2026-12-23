import type { GameFactory } from '@/server/engine';
import { shuffle } from '@/lib/text';
import { ADULTI, PAROLE } from './content';

const fronte: GameFactory = (ctx) => {
  const teams = [0, 1].map((t) => shuffle(ctx.players.filter((p) => p.team === t)).map((p) => p.id));
  const per = Math.min(3, Math.max(2, ...teams.map((t) => t.length)));
  const turns: string[] = [];
  for (let i = 0; i < per; i++) for (const t of teams) if (t.length) turns.push(t[i % t.length]);
  const deck = ctx.draw('fronte', PAROLE, 60);
  const words = ctx.adult ? shuffle([...deck.slice(0, 40), ...ctx.draw('fronte-18', ADULTI, 20)]) : deck;
  const score: Record<string, number> = {};
  const tot: [number, number] = [0, 0];
  let n = -1;
  let w = 0;
  let phase: 'ready' | 'play' | 'show' = 'ready';
  let log: { w: string; ok: boolean }[] = [];

  const who = () => ctx.players.find((p) => p.id === turns[n])!;
  const next = () => {
    n++;
    while (n < turns.length && !who().connected) n++;
    if (n >= turns.length) {
      // Vale il risultato della squadra, più un premio a chi indovina.
      const raw = Object.fromEntries(ctx.players.map((p) => [p.id, tot[p.team] * 2 + (score[p.id] || 0)]));
      return ctx.finish(raw, tot[0] === tot[1] ? `Pareggio, ${tot[0]} pari.` : `Rossi ${tot[0]}, Blu ${tot[1]}.`);
    }
    phase = 'ready';
    log = [];
    ctx.phase(20_000, begin);
  };
  const begin = () => {
    phase = 'play';
    ctx.phase(50_000, () => {
      phase = 'show';
      w++;
      ctx.phase(6000, next);
    });
  };
  next();

  const word = () => words[w % words.length];
  const base = () => ({ n: n + 1, total: turns.length, phase, who: turns[n], team: who()?.team, tot, ok: log.filter((l) => l.ok).length, log: phase === 'show' ? log : [] });
  return {
    input(id, m) {
      if (id !== turns[n]) return;
      if (m.t === 'go' && phase === 'ready') return begin();
      if (phase !== 'play' || (m.t !== 'ok' && m.t !== 'pass') || m.w !== w) return;
      log.push({ w: word(), ok: m.t === 'ok' });
      if (m.t === 'ok') {
        tot[who().team]++;
        score[id] = (score[id] || 0) + 1;
      }
      ctx.emitTv(m.t);
      w++;
      ctx.push();
    },
    presence() {
      if (phase !== 'show' && n < turns.length && !who().connected) next();
    },
    tv: base,
    // La parola va solo sul telefono in fronte: la TV la vedrebbe anche chi indovina.
    player: (id) => ({ ...base(), word: id === turns[n] && phase === 'play' ? word() : null, w }),
  };
};
export default fronte;
