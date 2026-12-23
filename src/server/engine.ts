import type { PlayerInfo } from '@/lib/types';

/**
 * Contratto tra il motore e un mini-gioco.
 * Il motore pensa a stanze, riconnessioni, squadre, punteggi e timer;
 * il gioco riceve un `Ctx` e restituisce una `GameInstance`.
 */
export interface GameInstance {
  /** Messaggio dal telefono di un partecipante. Va sempre validato: arriva dalla rete. */
  input(playerId: string, msg: any): void;
  /** Quello che vede la TV (tutti). Mai mettere qui dei segreti. */
  tv(): unknown;
  /** Quello che vede un solo telefono. */
  player(playerId: string): unknown;
  /** Un partecipante è caduto o tornato: utile per chi aspetta "tutti hanno risposto". */
  presence?(): void;
}

export interface Ctx {
  /** Partecipanti fissati all'inizio della partita, compresi quelli caduti nel frattempo. */
  readonly players: PlayerInfo[];
  /** Solo quelli collegati adesso. */
  online(): PlayerInfo[];
  /** La stanza è in modalità squadre (o il gioco è solo a squadre). */
  readonly teams: boolean;
  readonly adult: boolean;
  now(): number;
  /** Chi comanda adesso: cambia se il capotavola se ne va. */
  captain(): string | null;
  /** Fase principale con conto alla rovescia visibile. Una nuova fase annulla la precedente. */
  phase(ms: number, onEnd: () => void): void;
  /** Millisecondi rimasti nella fase, sulla scala dei tempi del gioco. */
  left(): number;
  after(ms: number, fn: () => void): () => void;
  every(ms: number, fn: () => void): () => void;
  /** Rimanda lo stato a TV e telefoni. */
  push(): void;
  /** Rimanda lo stato solo alla TV (per i giochi in tempo reale). */
  pushTv(): void;
  emitTv(name: string, data?: unknown): void;
  emitPlayer(id: string, name: string, data?: unknown): void;
  /** Pesca n elementi evitando quelli già usciti in questa stanza. */
  draw<T>(key: string, pool: readonly T[], n: number): T[];
  /** Fine partita: punti grezzi, il motore li riporta in scala 0-1000. */
  finish(raw: Record<string, number>, note?: string): void;
}

export type GameFactory = (ctx: Ctx) => GameInstance;
