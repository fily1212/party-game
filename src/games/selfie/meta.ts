import type { GameMeta } from '@/lib/types';

const meta: GameMeta = {
  id: 'selfie',
  name: 'Selfie a tema',
  icon: '🤳',
  tagline: 'La faccia giusta al momento sbagliato',
  rules: ['La TV dà un tema: fatti un selfie che lo interpreti.', 'Le foto vanno in TV e si vota la migliore.', 'Le foto non vengono salvate: spariscono a fine turno.'],
  minPlayers: 3,
  needs: ['camera'],
  crowd: true,
};
export default meta;
