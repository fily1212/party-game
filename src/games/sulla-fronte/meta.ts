import type { GameMeta } from '@/lib/types';

const meta: GameMeta = {
  id: 'sulla-fronte',
  name: 'Sulla fronte',
  icon: '🙈',
  tagline: 'Tutti vedono la parola, tranne te',
  rules: ['A turno uno mette il telefono in fronte, con lo schermo verso i compagni.', 'La squadra lo fa indovinare senza dire la parola.', 'Indovinata: china la testa in avanti. Passo: guarda il soffitto.'],
  minPlayers: 4,
  minPerTeam: 2,
  teamsOnly: true,
  needs: ['motion'],
  crowd: true,
};
export default meta;
