import type { GameMeta } from '@/lib/types';

const meta: GameMeta = {
  id: 'obbligo-verita',
  name: 'Obbligo o verità',
  icon: '🎭',
  tagline: 'Confessa o fai una figuraccia',
  rules: ['A turno si sceglie obbligo o verità.', 'Gli altri giudicano con un pollice: più sono in su, più punti prendi.', 'Una richiesta non ti va? Cambiala, senza spiegazioni.'],
  minPlayers: 2,
  untimed: true,
};
export default meta;
