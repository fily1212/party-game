import type { GameMeta } from '@/lib/types';

const meta: GameMeta = {
  id: 'caccia-colore',
  name: 'Caccia al colore',
  icon: '🎨',
  tagline: 'Trovalo in casa, inquadralo, scatta',
  rules: ['La TV mostra un colore: trova qualcosa di quella tinta.', 'Inquadralo nel mirino e scatta. Puoi riprovare finché c’è tempo.', 'Vince chi si avvicina di più.'],
  minPlayers: 2,
  needs: ['camera'],
};
export default meta;
