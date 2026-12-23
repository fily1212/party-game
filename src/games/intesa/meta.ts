import type { GameMeta } from '@/lib/types';

const meta: GameMeta = {
  id: 'intesa',
  name: 'Intesa',
  icon: '🤝',
  tagline: 'Una parola a testa, senza fretta',
  rules: ['Uno indovina: tutti gli altri vedono la parola sul telefono.', 'A turno dite una parola sola ciascuno, fino a comporre un indizio.', 'Niente cronometro: si va avanti finché vi divertite.'],
  minPlayers: 2,
  untimed: true,
};
export default meta;
