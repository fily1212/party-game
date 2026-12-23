import type { GameMeta } from '@/lib/types';

const meta: GameMeta = {
  id: 'parole-vietate',
  name: 'Parole vietate',
  icon: '🚫',
  tagline: 'Spiegalo senza dire l’ovvio',
  rules: ['Uno vede la parola e la fa indovinare agli altri parlando.', 'Le quattro parole in rosso sono proibite.', 'Tocca il nome di chi indovina. Niente cronometro.'],
  minPlayers: 2,
  untimed: true,
  crowd: true,
};
export default meta;
