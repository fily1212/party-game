import type { GameMeta } from '@/lib/types';

const meta: GameMeta = {
  id: 'bomba',
  name: 'Bomba a orologeria',
  icon: '💣',
  tagline: 'Liberatene prima del botto',
  rules: ['Se la bomba arriva a te, supera la prova sul telefono per passarla.', 'Nessuno sa quando esplode.', 'Chi resta in piedi vince.'],
  minPlayers: 2,
  needs: ['motion'],
};
export default meta;
