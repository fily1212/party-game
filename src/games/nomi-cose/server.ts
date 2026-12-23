import type { GameFactory } from '@/server/engine';
import { clean, normalize } from '@/lib/text';

const LETTERE = [...'ABCDEFGILMNOPRSTV'];
const ROUNDS = 2;

/** Vale sia con sia senza articolo: "La Spezia" va bene per la L e per la S. */
export const startsWith = (text: string, letter: string) => {
  const l = letter.toLowerCase();
  const raw = text.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
  return raw.length > 1 && (raw[0] === l || normalize(text)[0] === l);
};

const nomiCose: GameFactory = (ctx) => {
  const cats = ['Nome', 'Città o Paese', 'Animale', 'Cibo o bevanda', ctx.adult ? 'Cosa piccante' : 'Mestiere'];
  const letters = ctx.draw('lettere', LETTERE, ROUNDS);
  const score: Record<string, number> = {};
  let n = -1;
  let phase: 'write' | 'check' | 'show' = 'write';
  let sheets = new Map<string, string[]>();
  let stop: string | null = null;
  /** "autore:categoria" → chi contesta. */
  let doubts = new Map<string, Set<string>>();
  let ok = new Set<string>();
  let points = new Map<string, number[]>();

  const blank = () => cats.map(() => '');
  const next = () => {
    n++;
    if (n >= letters.length) return ctx.finish(score);
    phase = 'write';
    sheets = new Map(ctx.players.map((p) => [p.id, blank()]));
    doubts = new Map();
    ok = new Set();
    points = new Map();
    stop = null;
    ctx.phase(90_000, review);
  };
  const review = () => {
    phase = 'check';
    ctx.phase(45_000, show);
  };
  const valid = (id: string, c: number) => startsWith(sheets.get(id)![c], letters[n]);
  const rejected = (id: string, c: number) => {
    const judges = ctx.online().filter((p) => p.id !== id).length;
    return (doubts.get(`${id}:${c}`)?.size ?? 0) > judges / 2;
  };
  const show = () => {
    phase = 'show';
    for (const p of ctx.players) {
      const row = cats.map((_, c): number => {
        if (!valid(p.id, c) || rejected(p.id, c)) return 0;
        const mine = normalize(sheets.get(p.id)![c]);
        const twin = ctx.players.some((o) => o.id !== p.id && valid(o.id, c) && !rejected(o.id, c) && normalize(sheets.get(o.id)![c]) === mine);
        return twin ? 5 : 10;
      });
      points.set(p.id, row);
      score[p.id] = (score[p.id] || 0) + row.reduce((a, b) => a + b, 0);
    }
    ctx.phase(12_000, next);
  };
  const check = () => {
    if (phase === 'check' && ctx.online().every((p) => ok.has(p.id))) show();
  };
  next();

  const base = () => ({ n: n + 1, total: ROUNDS, phase, letter: letters[n], cats, stop });
  const all = () => ctx.players.map((p) => ({
    id: p.id,
    a: sheets.get(p.id)!.map((text, c) => ({ text, valid: valid(p.id, c), doubts: doubts.get(`${p.id}:${c}`)?.size ?? 0, pts: points.get(p.id)?.[c] ?? null })),
  }));
  return {
    input(id, m) {
      if (phase === 'write') {
        const sheet = sheets.get(id)!;
        if (m.t === 'a' && Number.isInteger(m.i) && m.i >= 0 && m.i < cats.length) {
          sheet[m.i] = clean(m.text, 24);
          return; // nessun push: gli altri non devono sapere niente
        }
        if (m.t !== 'stop' || stop || !sheet.every((_, c) => valid(id, c))) return;
        stop = id;
        ctx.emitTv('stop');
        if (ctx.left() > 10_000) return ctx.phase(10_000, review);
      } else if (phase === 'check') {
        if (m.t === 'ok') ok.add(id);
        else if (m.t === 'doubt' && typeof m.id === 'string' && m.id !== id && sheets.has(m.id) && Number.isInteger(m.c) && m.c >= 0 && m.c < cats.length) {
          const k = `${m.id}:${m.c}`;
          const set = doubts.get(k) ?? new Set<string>();
          if (!set.delete(id)) set.add(id);
          doubts.set(k, set);
        } else return;
      } else return;
      ctx.push();
      check();
    },
    presence: check,
    tv: () => ({ ...base(), rows: phase === 'write' ? [] : all(), done: [...ok] }),
    player: (id) => ({
      ...base(), sheet: sheets.get(id), ok: ok.has(id),
      rows: phase === 'check' ? all().filter((r) => r.id !== id) : [],
      mine: [...doubts].filter(([, s]) => s.has(id)).map(([k]) => k),
      won: phase === 'show' ? points.get(id)!.reduce((a, b) => a + b, 0) : null,
    }),
  };
};
export default nomiCose;
