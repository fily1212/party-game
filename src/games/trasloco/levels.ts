/** Misure in caselle da 50 px. Il pavimento è alla riga 14, lo schermo è alto 18 righe. */
export const CELL = 50;
export const FLOOR = 14;

export interface Level {
  name: string;
  /** Il mobile da consegnare: x di partenza e fatica (quota di giocatori che devono spingere). */
  cargo: { emoji: string; name: string; x: number; effort: number };
  w: number;
  /** Tratti di pavimento [da, a]; tra uno e l'altro c'è il vuoto. */
  floor: [number, number][];
  /** Mensole: ci si sale da sotto [x, riga, larghezza]. */
  ledges: [number, number, number][];
  /** Saracinesche [x, riga in alto, id dell'interruttore]. */
  gates: [number, number, string][];
  /** Ponti che compaiono [x, larghezza, id]. */
  bridges: [number, number, string][];
  /** Leve: basta toccarle. Pedane: serve una quota di giocatori insieme. */
  switches: { id: string; kind: 'leva' | 'pedana'; x: number; row: number; share?: number }[];
  coins: [number, number][];
  goal: number;
}

export const LEVELS: Level[] = [
  {
    name: 'Primo piano',
    cargo: { emoji: '📺', name: 'la TV', x: 9, effort: 0.3 },
    w: 50,
    floor: [[0, 17], [19, 50]],
    ledges: [[23, 11, 4]],
    gates: [[30, 0, 'a']],
    bridges: [],
    switches: [{ id: 'a', kind: 'leva', x: 25, row: 11 }],
    coins: [[5, 12], [13, 12], [18, 11], [24, 9], [26, 9], [34, 12], [38, 12], [42, 11]],
    goal: 45,
  },
  {
    name: 'Il ponte che non c’è',
    cargo: { emoji: '🛋️', name: 'il divano', x: 9, effort: 0.5 },
    w: 66,
    floor: [[0, 20], [28, 41], [43, 66]],
    ledges: [[12, 11, 3], [47, 10, 4]],
    gates: [[54, 0, 'b']],
    bridges: [[20, 8, 'a']],
    switches: [
      { id: 'a', kind: 'pedana', x: 16.5, row: 14, share: 1 },
      { id: 'b', kind: 'leva', x: 49, row: 10 },
    ],
    coins: [[13, 9], [14, 9], [22, 12], [25, 12], [32, 12], [36, 11], [42, 11], [48, 8], [50, 8], [57, 12]],
    goal: 61,
  },
  {
    name: 'Ultimo piano, senza ascensore',
    cargo: { emoji: '🎹', name: 'il pianoforte', x: 9, effort: 0.6 },
    w: 82,
    floor: [[0, 14], [16, 38], [47, 58], [60, 82]],
    ledges: [[21, 11, 3], [25, 8, 3], [51, 11, 3], [55, 8, 3]],
    gates: [[29, 7, 'a'], [66, 0, 'c']],
    bridges: [[38, 9, 'b']],
    switches: [
      { id: 'a', kind: 'leva', x: 32, row: 14 },
      { id: 'b', kind: 'pedana', x: 35.5, row: 14, share: 0.7 },
      { id: 'c', kind: 'leva', x: 56.5, row: 8 },
    ],
    coins: [[15, 11], [22, 9], [26, 6], [27, 6], [33, 12], [40, 12], [44, 12], [52, 9], [55, 6], [59, 11], [63, 12], [70, 12]],
    goal: 77,
  },
];
