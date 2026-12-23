'use client';
import { useEffect, useRef, useState } from 'react';

type Perm = { requestPermission?: () => Promise<string> };
const has = (n: 'DeviceMotionEvent' | 'DeviceOrientationEvent') => typeof window !== 'undefined' && n in window;

/** iPhone vuole un permesso esplicito, richiesto durante un tocco. */
export const mustAskMotion = () =>
  has('DeviceMotionEvent') && typeof (window.DeviceMotionEvent as unknown as Perm).requestPermission === 'function';

export async function askMotion(): Promise<boolean> {
  try {
    const m = await (window.DeviceMotionEvent as unknown as Perm).requestPermission?.();
    const o = await (window.DeviceOrientationEvent as unknown as Perm).requestPermission?.();
    return (m ?? 'granted') === 'granted' && (o ?? 'granted') === 'granted';
  } catch {
    return false;
  }
}

/** `live` diventa vero al primo dato reale: finché è falso si mostra il controllo di riserva. */
function useSensor(event: 'devicemotion' | 'deviceorientation', read: (e: any) => boolean) {
  const [live, setLive] = useState(false);
  const cb = useRef(read);
  cb.current = read;
  useEffect(() => {
    let seen = false;
    const h = (e: Event) => {
      if (cb.current(e) && !seen) {
        seen = true;
        setLive(true);
      }
    };
    window.addEventListener(event, h);
    return () => window.removeEventListener(event, h);
  }, [event]);
  return live;
}

/** Intensità dello scuotimento, circa 0-1. */
export function useShake(cb: (force: number) => void) {
  const last = useRef<number[] | null>(null);
  return useSensor('devicemotion', (e: DeviceMotionEvent) => {
    const a = e.accelerationIncludingGravity;
    if (!a || a.x == null || a.y == null || a.z == null) return false;
    const now = [a.x, a.y, a.z];
    if (last.current) {
      const d = Math.hypot(...now.map((v, i) => v - last.current![i]));
      cb(Math.min(1, d / 25));
    }
    last.current = now;
    return true;
  });
}

/** 1 = schermo verso il soffitto, 0 = verticale, -1 = schermo verso il pavimento. */
export function useTilt(cb: (up: number) => void) {
  return useSensor('deviceorientation', (e: DeviceOrientationEvent) => {
    if (e.beta == null || e.gamma == null) return false;
    const r = Math.PI / 180;
    cb(Math.cos(e.beta * r) * Math.cos(e.gamma * r));
    return true;
  });
}
