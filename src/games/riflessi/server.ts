import type { GameFactory } from '@/server/engine';
import { num, pick } from '@/lib/text';

const TRAPS = ['FORA!', 'ORO!', 'ERA!', 'ORSA!', 'ORMA!', 'DORA!', 'ORTO!', 'ALLORA…', 'NON ORA!', 'QUASI…'];
const ROUNDS = 7;
const PTS = [6, 4, 3, 2];
/** Sotto questa soglia non è un riflesso, è una scommessa. */
const HUMAN = 90;

const riflessi: GameFactory = (ctx) => {
  const score: Record<string, number> = {};
  let n = 0;
  let phase: 'wait' | 'go' | 'show' = 'wait';
  let word = 'Aspetta…';
  let goAt = 0;
  let burned = new Set<string>();
  let times = new Map<string, number>();
  let cancel: (() => void)[] = [];
  let closing = false;

  // Niente ctx.phase: un conto alla rovescia svelerebbe il momento buono.
  const next = () => {
    n++;
    if (n > ROUNDS) return ctx.finish(score);
    phase = 'wait';
    word = 'Aspetta…';
    burned = new Set();
    times = new Map();
    closing = false;
    let t = 1800 + Math.random() * 2600;
    cancel = [];
    for (let i = pick([0, 1, 1, 2, 3]); i > 0; i--) {
      const trap = pick(TRAPS);
      cancel.push(ctx.after(t, () => ((word = trap), ctx.push())));
      cancel.push(ctx.after(t + 750, () => ((word = 'Aspetta…'), ctx.push())));
      t += 1500 + Math.random() * 1800;
    }
    cancel.push(ctx.after(t, () => {
      phase = 'go';
      word = 'ORA!';
      goAt = ctx.now();
      ctx.push();
      cancel.push(ctx.after(2500, close));
    }));
    ctx.push();
  };
  const close = () => {
    if (closing) return;
    closing = true;
    cancel.forEach((f) => f());
    // Un attimo per i telefoni con la rete più lenta: conta l'ora del tocco, non quella di arrivo.
    ctx.after(350, () => {
      phase = 'show';
      [...times].sort((a, b) => a[1] - b[1]).forEach(([id], i) => (score[id] = (score[id] || 0) + (PTS[i] ?? 1)));
      ctx.push();
      ctx.after(4000, next);
    });
  };
  const check = () => {
    if (phase !== 'show' && ctx.online().every((p) => burned.has(p.id) || times.has(p.id))) close();
  };
  next();
  const base = () => ({ n, total: ROUNDS, phase });
  return {
    input(id, m) {
      if (m.t !== 'tap' || phase === 'show' || burned.has(id) || times.has(id)) return;
      const at = num(m.at, ctx.now() - 350, ctx.now()) ?? ctx.now();
      if (phase === 'wait' || at - goAt < HUMAN) burned.add(id);
      else times.set(id, Math.round(at - goAt));
      ctx.push();
      check();
    },
    presence: check,
    tv: () => ({ ...base(), word, burned: [...burned], times: phase === 'show' ? [...times].sort((a, b) => a[1] - b[1]) : [] }),
    player: (id) => ({ ...base(), phase: phase === 'show' ? 'show' : 'live', burned: burned.has(id), tapped: times.has(id), ms: phase === 'show' ? times.get(id) ?? null : null, first: phase === 'show' && [...times].every(([, t]) => t >= (times.get(id) ?? Infinity)) && times.has(id) }),
  };
};
export default riflessi;
