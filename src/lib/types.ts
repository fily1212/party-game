export type Team = 0 | 1;
export const TEAM_NAMES = ['Rossi', 'Blu'] as const;
export const TEAM_COLORS = ['#d8382b', '#2368b4'] as const;
export const MAX_PLAYERS = 16;

export interface PlayerInfo {
  id: string;
  name: string;
  avatar: string;
  color: string;
  team: Team;
  score: number;
  connected: boolean;
}

/** Scheda del gioco: è tutto ciò che la lobby deve sapere. */
export interface GameMeta {
  /** Uguale al nome della cartella. */
  id: string;
  name: string;
  icon: string;
  tagline: string;
  /** Due o tre frasi brevi, mostrate su TV e telefoni prima di iniziare. */
  rules: string[];
  minPlayers: number;
  /** Si gioca sempre Rossi contro Blu, anche se la stanza è in modalità singoli. */
  teamsOnly?: boolean;
  minPerTeam?: number;
  /** Permessi da chiedere sul telefono prima di iniziare. */
  needs?: ('motion' | 'camera')[];
  /** Compare solo con la modalità adulti attiva. */
  adultOnly?: boolean;
  /** Senza cronometro: lo chiude il capotavola, quindi resta fuori dalla serata a sorpresa. */
  untimed?: boolean;
  /** Dà il meglio in tanti: da 6 in su la lobby lo segnala. */
  crowd?: boolean;
}

export type Status = 'lobby' | 'intro' | 'play' | 'results' | 'final';

export interface RoundResult {
  points: Record<string, number>;
  teamPoints: [number, number] | null;
  note: string | null;
}

export interface RoomState {
  code: string;
  joinBase: string | null;
  status: Status;
  players: PlayerInfo[];
  captain: string | null;
  settings: { teams: boolean; adult: boolean };
  teamScores: [number, number];
  gameId: string | null;
  /** Numero progressivo della partita: distingue due partite allo stesso gioco. */
  run: number;
  participants: string[];
  ready: string[];
  result: RoundResult | null;
  queueLeft: number;
  autoAt: number | null;
}

export interface ViewPacket {
  run: number;
  endsAt: number | null;
  totalMs: number;
  data: any;
}

export type Command =
  | { c: 'start'; game: string }
  | { c: 'serata'; n: number }
  | { c: 'go' }
  | { c: 'next' }
  | { c: 'stop' }
  | { c: 'settings'; teams?: boolean; adult?: boolean }
  | { c: 'shuffle' }
  | { c: 'reset' }
  | { c: 'kick'; id: string }
  | { c: 'team'; team: Team }
  | { c: 'ready' };
