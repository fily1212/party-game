import type { GameMeta } from '@/lib/types';

const meta: GameMeta = {
  id: 'impostore',
  name: 'L’impostore',
  icon: '🕵️',
  tagline: 'Uno di voi non sa la parola',
  rules: ['Tutti ricevono la parola segreta, tranne l’impostore.', 'A turno dite ad alta voce un indizio: non troppo chiaro, non troppo vago.', 'Poi si vota. Se scoperto, l’impostore può salvarsi indovinando la parola.'],
  minPlayers: 3,
  crowd: true,
};
export default meta;
