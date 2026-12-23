import { shuffle } from '@/lib/text';

/** Cartella regolare: 3 righe da 5 numeri, una decina per colonna, nessuna colonna vuota. 0 = casella vuota. */
export function makeCard(): number[][] {
  let rows: number[][];
  do rows = Array.from({ length: 3 }, () => shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 5));
  while (new Set(rows.flat()).size < 9);
  const card = Array.from({ length: 3 }, () => Array<number>(9).fill(0));
  for (let c = 0; c < 9; c++) {
    const lo = c === 0 ? 1 : c * 10;
    const hi = c === 8 ? 90 : c * 10 + 9;
    const here = [0, 1, 2].filter((r) => rows[r].includes(c));
    const nums = shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, here.length).sort((a, b) => a - b);
    here.forEach((r, i) => (card[r][c] = nums[i]));
  }
  return card;
}
