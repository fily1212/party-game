import type { GameMeta } from '@/lib/types';

const meta: GameMeta = {
  id: 'piu-probabile',
  name: 'Chi di voi?',
  icon: '👉',
  tagline: 'Puntate il dito, senza pietà',
  rules: ['Leggi la situazione e vota la persona più adatta. Vale anche votarsi.', 'Fa punti chi sta con la maggioranza.', 'I più votati si prendono la gloria.'],
  minPlayers: 3,
  crowd: true,
};
export default meta;
