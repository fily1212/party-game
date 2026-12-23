import type { GameMeta } from '@/lib/types';

const meta: GameMeta = {
  id: 'sumo',
  name: 'Sumo',
  icon: '🥋',
  tagline: 'Butta fuori tutti dal cerchio',
  rules: ['Muoviti con la levetta e spingi gli altri fuori dal ring.', 'La carica dà una botta forte, ma poi scivoli.', 'Il ring si restringe. Tre manche.'],
  minPlayers: 2,
  crowd: true,
};
export default meta;
