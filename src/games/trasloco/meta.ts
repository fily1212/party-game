import type { GameMeta } from '@/lib/types';

const meta: GameMeta = {
  id: 'trasloco',
  name: 'Trasloco elastico',
  icon: '🛋️',
  tagline: 'Legati con l’elastico, un divano da consegnare',
  rules: [
    'Siete tutti legati: si va avanti solo insieme.',
    'Spingete il mobile fino al camion. Se è pesante servono più persone.',
    'Leve e pedane aprono la strada. Se penzoli nel vuoto, salta: l’elastico ti lancia su.',
  ],
  minPlayers: 2,
  crowd: true,
};
export default meta;
