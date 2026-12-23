import type { GameMeta } from '@/lib/types';

const meta: GameMeta = {
  id: 'champagne',
  name: 'Champagne!',
  icon: '🍾',
  tagline: 'Scuotete finché non salta il tappo',
  rules: ['Scuotete il telefono per far salire la pressione della vostra bottiglia.', 'Quando compare FERMI, immobili: chi scuote fa uscire il gas.', 'Si gioca al meglio di tre. Tieni ben saldo il telefono.'],
  minPlayers: 2,
  teamsOnly: true,
  needs: ['motion'],
  crowd: true,
};
export default meta;
