'use client';
import { useEffect, useRef } from 'react';
import { H, W } from './arena';

type Pos = [number, number];

/**
 * Canvas che disegna a 60 fps interpolando le posizioni ricevute dal server.
 * `at(id, x, y)` restituisce la posizione smussata dell'oggetto.
 */
export function useArena(draw: (g: CanvasRenderingContext2D, at: (id: string, x: number, y: number) => Pos) => void) {
  const ref = useRef<HTMLCanvasElement>(null);
  const cb = useRef(draw);
  cb.current = draw;
  useEffect(() => {
    const c = ref.current!;
    const g = c.getContext('2d')!;
    const smooth = new Map<string, Pos>();
    let raf = 0;
    let last = performance.now();
    const loop = (t: number) => {
      const k = 1 - Math.exp(-(t - last) / 45);
      last = t;
      const w = Math.min(1600, Math.round(c.clientWidth * Math.min(1.5, devicePixelRatio)));
      if (w && c.width !== w) {
        c.width = w;
        c.height = Math.round((w * H) / W);
      }
      g.setTransform(c.width / W, 0, 0, c.width / W, 0, 0);
      cb.current(g, (id, x, y) => {
        const p = smooth.get(id);
        const far = !p || Math.hypot(p[0] - x, p[1] - y) > 260;
        const n: Pos = far ? [x, y] : [p![0] + (x - p![0]) * k, p![1] + (y - p![1]) * k];
        smooth.set(id, n);
        return n;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return ref;
}

export function token(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, emoji: string, name?: string) {
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fillStyle = color;
  g.fill();
  g.lineWidth = 5;
  g.strokeStyle = '#1c1a17';
  g.stroke();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#1c1a17';
  g.font = `${r * 1.25}px sans-serif`;
  g.fillText(emoji, x, y + r * 0.08);
  if (name) {
    g.font = '700 24px "Rubik Variable", sans-serif';
    g.lineWidth = 6;
    g.strokeStyle = '#fbf3df';
    g.strokeText(name, x, y + r + 20);
    g.fillText(name, x, y + r + 20);
  }
}
