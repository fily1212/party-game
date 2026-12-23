import { num } from '@/lib/text';

export const W = 1600;
export const H = 900;

export interface Body { id: string; x: number; y: number; jx: number; jy: number }

/** Dispone i giocatori in cerchio attorno al centro. */
export const spawn = (ids: string[]): Body[] =>
  ids.map((id, i) => {
    const a = (i / ids.length) * Math.PI * 2;
    return { id, x: W / 2 + Math.cos(a) * 560, y: H / 2 + Math.sin(a) * 300, jx: 0, jy: 0 };
  });

export function steer(b: Body, m: any) {
  const x = num(m.x, -1, 1) ?? 0;
  const y = num(m.y, -1, 1) ?? 0;
  const d = Math.max(1, Math.hypot(x, y));
  b.jx = x / d;
  b.jy = y / d;
}

export function step(b: Body, speed: number, dt: number, r: number) {
  b.x = Math.max(r, Math.min(W - r, b.x + b.jx * speed * dt));
  b.y = Math.max(r, Math.min(H - r, b.y + b.jy * speed * dt));
}
export const near = (a: { x: number; y: number }, b: { x: number; y: number }, d: number) =>
  (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < d * d;
