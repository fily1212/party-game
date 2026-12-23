import type { PlayerInfo, RoomState } from './types';

interface Common<V> {
  /** Lo stato mandato dal server: `tv()` per la TV, `player(id)` per il telefono. */
  view: V;
  endsAt: number | null;
  totalMs: number;
  room: RoomState;
  player(id: string): PlayerInfo;
  /** Ascolta gli eventi inviati con ctx.emitTv / ctx.emitPlayer. */
  on(name: string, cb: (data: any) => void): () => void;
}
export type TvProps<V = any> = Common<V>;
export interface PhoneProps<V = any> extends Common<V> {
  me: PlayerInfo;
  send(msg: Record<string, unknown>): void;
}
