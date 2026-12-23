import type { GameFactory } from '@/server/engine';
import { shuffle } from '@/lib/text';
import { quizGame } from '../_shared/quiz';
import { ADULTI, DOMANDE } from './content';

const quiz: GameFactory = (ctx) => {
  const spicy = ctx.adult ? ctx.draw('quiz-18', ADULTI, 3) : [];
  return quizGame(ctx, shuffle([...ctx.draw('quiz', DOMANDE, 8 - spicy.length), ...spicy]), 16);
};
export default quiz;
