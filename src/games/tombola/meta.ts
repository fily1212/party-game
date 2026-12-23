import type { GameMeta } from '@/lib/types';

const meta: GameMeta = {
  id: 'tombola',
  name: 'Tombola',
  icon: '🎱',
  tagline: 'Il tabellone in TV, la cartella in mano',
  rules: ['Ognuno ha una cartella sul telefono: tocca i numeri quando escono.', 'Se ti distrai puoi segnarli dopo, ma il premio va a chi arriva prima.', 'Ambo, terna, quaterna, cinquina e tombola.'],
  minPlayers: 2,
  crowd: true,
};
export default meta;
