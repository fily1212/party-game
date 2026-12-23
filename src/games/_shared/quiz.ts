import type { Ctx, GameInstance } from '@/server/engine';
import { shuffle } from '@/lib/text';

/** Domanda, risposta giusta, tre sbagliate. */
export type Question = [q: string, right: string, ...wrong: [string, string, string]];

export interface QuizView {
  n: number;
  total: number;
  q: string;
  options: string[];
  answered: string[];
  right: number | null;
  mine?: number | null;
  gained?: number;
  counts?: string[][];
}

/** Motore a scelta multipla riusato da più giochi. */
export function quizGame(ctx: Ctx, questions: Question[], seconds: number): GameInstance {
  const score: Record<string, number> = {};
  let n = -1;
  let q = '';
  let options: string[] = [];
  let right = 0;
  let open = false;
  let answers = new Map<string, number>();
  let gained: Record<string, number> = {};

  const next = () => {
    n++;
    if (n >= questions.length) return ctx.finish(score);
    const [text, ok, ...wrong] = questions[n];
    q = text;
    options = shuffle([ok, ...wrong]);
    right = options.indexOf(ok);
    answers = new Map();
    gained = {};
    open = true;
    ctx.phase(seconds * 1000, reveal);
  };
  const reveal = () => {
    open = false;
    for (const [id, g] of Object.entries(gained)) score[id] = (score[id] || 0) + g;
    ctx.phase(5000, next);
  };
  const check = () => {
    if (open && ctx.online().every((p) => answers.has(p.id))) reveal();
  };
  next();

  const base = (): QuizView => ({ n: n + 1, total: questions.length, q, options, answered: [...answers.keys()], right: open ? null : right });
  return {
    input(id, m) {
      if (!open || answers.has(id) || !Number.isInteger(m.a) || m.a < 0 || m.a >= options.length) return;
      answers.set(id, m.a);
      if (m.a === right) gained[id] = 500 + Math.round(500 * (ctx.left() / (seconds * 1000)));
      ctx.push();
      check();
    },
    presence: check,
    tv: () => ({ ...base(), counts: open ? undefined : options.map((_, i) => [...answers].filter(([, a]) => a === i).map(([id]) => id)) }),
    player: (id) => ({ ...base(), mine: answers.get(id) ?? null, gained: open ? 0 : gained[id] || 0 }),
  };
}
