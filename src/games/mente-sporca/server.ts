import type { GameFactory } from '@/server/engine';
import { quizGame } from '../_shared/quiz';
import { INDOVINELLI } from './content';

const menteSporca: GameFactory = (ctx) => quizGame(ctx, ctx.draw('mente-sporca', INDOVINELLI, 8), 18);
export default menteSporca;
