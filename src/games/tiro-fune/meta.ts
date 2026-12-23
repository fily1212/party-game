import type { GameMeta } from '@/lib/types';

const meta: GameMeta = {
  id: 'tiro-fune',
  name: 'Tiro alla fune',
  icon: '🪢',
  tagline: 'Tirate tutti insieme, a tempo',
  rules: ['Tocca il telefono esattamente quando il cerchio si chiude.', 'Chi va a tempo tira. Chi tocca a caso frena la squadra.', 'Il ritmo accelera.'],
  minPlayers: 2,
  teamsOnly: true,
  crowd: true,
};
export default meta;
