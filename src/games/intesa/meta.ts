import type { GameMeta } from '@/lib/types';

const meta: GameMeta = {
  id: 'intesa',
  name: 'Intesa',
  icon: '🤝',
  tagline: 'Una parola a testa, senza fretta',
  rules: ['Uno indovina: gli altri vedono la parola sul telefono.', 'Chi suggerisce dice una parola sola a testa. In tanti si suggerisce in tre, a rotazione.', 'Niente cronometro: si va avanti finché vi divertite.'],
  minPlayers: 2,
  untimed: true,
  crowd: true,
};
export default meta;
