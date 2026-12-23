import type { Ctx, GameInstance } from '@/server/engine';
import { pick, shuffle } from '@/lib/text';

export interface Carta { w: string; no?: string[] }
export interface Mazzo { id: string; name: string; icon: string; adult?: boolean; carte: (string | Carta)[] }

export interface ParoleView {
  phase: 'setup' | 'ready' | 'play' | 'round';
  mode: 'indovina' | 'spiega';
  decks: { id: string; name: string; icon: string; adult: boolean }[];
  chosen: string[];
  captain: string | null;
  /** Protagonista del turno: chi indovina (`indovina`) o chi fa indovinare (`spiega`). */
  star: string;
  crew: string[];
  n: number;
  per: number;
  log: { w: string; by: string | null }[];
  score: Record<string, number>;
  card?: Carta | null;
  k?: number;
}

const PER_TURN = 5;
/** Oltre questo numero di compagni suggeriscono in tre, a rotazione: dieci indizi a testa sono un'eternità. */
const FEW = 4;
const TRIO = 3;

/**
 * Generatore di parole a turni, senza cronometro.
 * - `indovina`: tutti vedono la parola tranne il protagonista.
 * - `spiega`: la vede solo il protagonista (e, a squadre, gli avversari che controllano).
 */
export function paroleGame(ctx: Ctx, key: string, mode: ParoleView['mode'], all: Mazzo[]): GameInstance {
  const decks = all.filter((d) => ctx.adult || !d.adult);
  let chosen = [decks[0].id];
  const score: Record<string, number> = Object.fromEntries(ctx.players.map((p) => [p.id, 0]));
  const order = shuffle(ctx.players).map((p) => p.id);
  let phase: ParoleView['phase'] = 'setup';
  let i = -1;
  let k = 0;
  let card: Carta = { w: '' };
  let log: ParoleView['log'] = [];

  const who = (id: string) => ctx.players.find((p) => p.id === id)!;
  const star = () => order[Math.max(0, i)];
  /** Compagni del protagonista; se è solo in squadra giocano tutti con lui. */
  const crew = () => {
    const others = ctx.online().filter((p) => p.id !== star());
    const mates = ctx.teams ? others.filter((p) => p.team === who(star()).team) : others;
    const ids = (mates.length ? mates : others).map((p) => p.id);
    if (mode !== 'indovina' || ids.length <= FEW) return ids;
    // Quelli che vengono dopo nell'ordine: a ogni turno cambia il terzetto.
    const at = Math.max(0, i);
    return [...order.slice(at + 1), ...order.slice(0, at)].filter((id) => ids.includes(id)).slice(0, TRIO);
  };
  const deal = () => {
    k++;
    const d = pick(decks.filter((x) => chosen.includes(x.id)));
    const c = ctx.draw(`${key}-${d.id}`, d.carte, 1)[0];
    card = typeof c === 'string' ? { w: c } : c;
  };
  const turn = () => {
    i++;
    while (i < order.length && !who(order[i]).connected) i++;
    log = [];
    phase = i < order.length ? 'ready' : 'round';
    if (phase === 'round') i = order.length - 1;
  };
  const sees = (id: string) =>
    mode === 'indovina' ? id !== star() : id === star() || (ctx.teams && who(id).team !== who(star()).team && !crew().includes(id));

  const view = (): ParoleView => ({
    phase, mode, chosen, captain: ctx.captain(), star: star(), crew: crew(), n: log.length + 1, per: PER_TURN, log, score,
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
      } else if (phase === 'ready') {
        if (m.t !== 'go') return;
        phase = 'play';
        deal();
      } else {
        // Guida chi vede la parola: nel dubbio di un doppio tocco vale il primo (k cambia a ogni carta).
        const drives = mode === 'indovina' ? crew().includes(id) : id === star();
        if (!drives || m.k !== k) return;
        if (m.t === 'ok') {
          const by = mode === 'indovina' ? star() : crew().includes(m.by) ? (m.by as string) : null;
          if (!by) return;
          log = [...log, { w: card.w, by }];
          score[by] += 2;
          for (const h of mode === 'indovina' ? crew() : [star()]) score[h] += 1;
          ctx.emitTv('ok');
        } else if (m.t === 'pass') {
          log = [...log, { w: card.w, by: null }];
          ctx.emitTv('pass');
        } else if (m.t !== 'swap') return;
        if (log.length >= PER_TURN) turn();
        else deal();
      }
      ctx.push();
    },
    presence() {
      if ((phase === 'ready' || phase === 'play') && !who(star()).connected) turn();
    },
    tv: view,
    player: (id) => ({ ...view(), k, card: phase === 'play' && sees(id) ? card : null }),
  };
}
