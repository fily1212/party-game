import type { GameMeta } from '@/lib/types';

const meta: GameMeta = {
  id: 'disegna',
  name: 'Disegna e indovina',
  icon: '✏️',
  tagline: 'Un dito, una parola, zero talento',
  rules: ['A turno si disegna sul telefono: il disegno appare in TV.', 'Gli altri scrivono la risposta. Prima indovini, più punti fai.', 'Chi disegna guadagna per ogni risposta giusta.'],
  minPlayers: 2,
};
export default meta;
