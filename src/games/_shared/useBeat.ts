'use client';
import { useEffect, useRef } from 'react';
import { serverNow } from '@/lib/net';

/** Chiama `draw` a ogni fotogramma con l'avanzamento verso il prossimo battito (0-1) e `hit` a ogni battito. */
export function useBeat(beats: number[], draw: (progress: number) => void, hit?: () => void) {
  const f = useRef({ draw, hit });
  f.current = { draw, hit };
  useEffect(() => {
    let raf = 0;
    let i = 0;
    const loop = () => {
      const now = serverNow();
      while (i < beats.length && beats[i] <= now) {
        if (now - beats[i] < 120) f.current.hit?.();
        i++;
      }
      const gap = i > 0 && i < beats.length ? beats[i] - beats[i - 1] : 850;
      f.current.draw(i < beats.length ? Math.max(0, 1 - (beats[i] - now) / gap) : 0);
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [beats]);
}
