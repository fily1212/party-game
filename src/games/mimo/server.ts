import type { GameFactory } from '@/server/engine';
import { paroleGame } from '../_shared/parole';
import { MAZZI } from './content';

const gioco: GameFactory = (ctx) => paroleGame(ctx, 'mimo', 'spiega', MAZZI);
export default gioco;
