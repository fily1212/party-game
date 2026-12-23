import type { GameMeta } from '@/lib/types';

const meta: GameMeta = {
  id: 'nomi-cose',
  name: 'Nomi, cose, città',
  icon: '📝',
  tagline: 'Una lettera, cinque caselle, poco tempo',
  rules: ['Riempi le caselle con parole che iniziano con la lettera in TV.', 'Chi finisce ferma tutti: restano dieci secondi.', 'Risposta unica 10 punti, doppione 5. Quelle inventate si contestano.'],
  minPlayers: 2,
  crowd: true,
};
export default meta;
