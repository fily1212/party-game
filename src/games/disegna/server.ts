import type { GameFactory } from '@/server/engine';
import { clean, distance, normalize, shuffle } from '@/lib/text';
import { PAROLE, PICCANTI } from './content';

interface Stroke { c: number; w: number; p: number[] }
const MAX_POINTS = 30_000;

const disegna: GameFactory = (ctx) => {
  const order = shuffle(ctx.players).map((p) => p.id);
  const turns = order.length <= 3 ? [...order, ...order] : order.slice(0, 8);
  const score: Record<string, number> = {};
  let n = -1;
  let phase: 'pick' | 'draw' | 'show' = 'pick';
  let words: string[] = [];
  let word = '';
  let strokes: Stroke[] = [];
  let points = 0;
  let got: { id: string; pts: number }[] = [];
  let tries: { id: string; text: string }[] = [];
  let shown = new Set<number>();
  let hints: (() => void)[] = [];

  const next = () => {
    n++;
    // Salta chi è uscito.
    while (n < turns.length && !ctx.players.find((p) => p.id === turns[n])!.connected) n++;
    if (n >= turns.length) return ctx.finish(score);
    phase = 'pick';
    words = ctx.draw('disegna', PAROLE, 3);
    if (ctx.adult) words[2] = ctx.draw('disegna-18', PICCANTI, 1)[0];
    word = '';
    strokes = [];
    points = 0;
    got = [];
    tries = [];
    shown = new Set();
    ctx.phase(12_000, () => begin(words[0]));
  };
  const begin = (w: string) => {
    word = w;
    phase = 'draw';
    ctx.phase(75_000, show);
    const letters = shuffle([...w].map((c, i) => ({ c, i })).filter((x) => /\p{L}/u.test(x.c)));
    hints = [35_000, 55_000].map((ms, k) =>
      ctx.after(ms, () => {
        if (letters.length > k + 2) {
          shown.add(letters[k].i);
          ctx.push();
        }
      }),
    );
  };
  const show = () => {
    hints.forEach((f) => f());
    phase = 'show';
    ctx.phase(6000, next);
  };
  const check = () => {
    if (phase === 'draw') {
      if (!ctx.players.find((p) => p.id === turns[n])!.connected) return show();
      const left = ctx.online().filter((p) => p.id !== turns[n] && !got.some((g) => g.id === p.id));
      if (!left.length) show();
    }
  };
  next();

  const mask = () => [...word].map((c, i) => (/\p{L}/u.test(c) && !shown.has(i) ? '_' : c)).join('');
  const base = () => ({
    n: n + 1, total: turns.length, phase, artist: turns[n], got,
    hint: phase === 'draw' ? mask() : null, word: phase === 'show' ? word : null, tries: tries.slice(-6),
  });
  return {
    input(id, m) {
      const artist = id === turns[n];
      if (artist && phase === 'pick' && m.t === 'pick' && words.includes(m.w)) return begin(m.w);
      if (phase !== 'draw') return;
      if (artist) {
        if (m.t === 's' && Array.isArray(m.p) && m.p.length % 2 === 0 && m.p.length <= 400 && points < MAX_POINTS) {
          const p = m.p.map((x: unknown) => (typeof x === 'number' && x >= -50 && x <= 1050 ? Math.round(x) : 0));
          points += p.length;
          const c = Number.isInteger(m.c) ? Math.max(0, Math.min(9, m.c)) : 0;
          const w = Number.isInteger(m.w) ? Math.max(2, Math.min(60, m.w)) : 8;
          if (m.new || !strokes.length) strokes.push({ c, w, p });
          else strokes[strokes.length - 1].p.push(...p);
          ctx.emitTv('s', { c, w, p, new: !!m.new });
        } else if (m.t === 'undo') {
          strokes.pop();
          ctx.push();
        } else if (m.t === 'clear') {
          strokes = [];
          points = 0;
          ctx.push();
        }
        return;
      }
      if (m.t !== 'guess' || got.some((g) => g.id === id)) return;
      const text = clean(m.text, 40);
      if (!text) return;
      const a = normalize(text);
      const b = normalize(word);
      if (a === b) {
        const pts = Math.max(3, 10 - got.length * 2);
        got.push({ id, pts });
        score[id] = (score[id] || 0) + pts;
        score[turns[n]] = (score[turns[n]] || 0) + Math.ceil(8 / Math.max(1, ctx.players.length - 1)) + 1;
        ctx.emitTv('got');
      } else {
        const close = b.length > 3 && distance(a, b) <= (b.length > 7 ? 2 : 1);
        ctx.emitPlayer(id, 'miss', { close });
        // Un tentativo quasi giusto non va in TV: sarebbe un suggerimento.
        if (!close) tries.push({ id, text });
      }
      ctx.push();
      check();
    },
    presence: check,
    tv: () => ({ ...base(), strokes }),
    player: (id) => ({
      ...base(),
      ...(id === turns[n] ? { words: phase === 'pick' ? words : null, secret: word, strokes } : {}),
      mine: got.find((g) => g.id === id)?.pts ?? null,
    }),
  };
};
export default disegna;
