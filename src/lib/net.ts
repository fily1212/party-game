'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import type { Command, PlayerInfo, RoomState, ViewPacket } from './types';

let offset = 0;
/** Ora del server, corretta per la differenza tra gli orologi dei dispositivi. */
export const serverNow = () => Date.now() + offset;

async function syncClock(s: Socket) {
  let best = Infinity;
  for (let i = 0; i < 6; i++) {
    const t0 = Date.now();
    const server: number = await new Promise((r) => s.emit('sync', r));
    const rtt = Date.now() - t0;
    if (rtt < best) {
      best = rtt;
      offset = server + rtt / 2 - Date.now();
    }
    await new Promise((r) => setTimeout(r, 120));
  }
}

export const store = {
  get(k: string): any {
    try {
      return JSON.parse(localStorage.getItem(k) || 'null');
    } catch {
      return null;
    }
  },
  set(k: string, v: unknown) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {}
  },
  del(k: string) {
    try {
      localStorage.removeItem(k);
    } catch {}
  },
};

const GHOST: PlayerInfo = { id: '', name: '…', avatar: '👻', color: '#999', team: 0, score: 0, connected: false };

/** Connessione alla stanza. `hello` viene ripetuto a ogni riconnessione. */
export function useRoom(hello: ((s: Socket) => void) | null) {
  const [room, setRoom] = useState<RoomState | null>(null);
  const [view, setView] = useState<ViewPacket | null>(null);
  const [online, setOnline] = useState(false);
  const [kicked, setKicked] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const sock = useRef<Socket | null>(null);
  const subs = useRef(new Map<string, Set<(d: any) => void>>());
  const helloRef = useRef(hello);
  helloRef.current = hello;
  const enabled = !!hello;

  useEffect(() => {
    if (!enabled) return;
    const s = io({ transports: ['websocket', 'polling'], reconnectionDelayMax: 2500 });
    sock.current = s;
    s.on('connect', () => {
      setOnline(true);
      helloRef.current?.(s);
      syncClock(s);
    });
    s.on('disconnect', () => setOnline(false));
    s.on('room', setRoom);
    s.on('view', setView);
    s.on('kicked', () => setKicked(true));
    s.on('ev', (e: { name: string; data: unknown }) => subs.current.get(e.name)?.forEach((f) => f(e.data)));
    // Sbloccando il telefono non si aspetta il timer di riconnessione.
    const wake = () => document.visibilityState === 'visible' && !s.connected && s.connect();
    document.addEventListener('visibilitychange', wake);
    return () => {
      document.removeEventListener('visibilitychange', wake);
      s.disconnect();
    };
  }, [enabled]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const cmd = useCallback((c: Command) => {
    sock.current?.emit('cmd', c, (err: string | null) => err && setToast(err));
  }, []);
  const send = useCallback((m: Record<string, unknown>) => {
    if (sock.current?.connected) sock.current.emit('in', m);
  }, []);
  const leave = useCallback(() => {
    sock.current?.emit('leave');
  }, []);
  const on = useCallback((name: string, cb: (d: any) => void) => {
    const set = subs.current.get(name) ?? new Set();
    subs.current.set(name, set.add(cb));
    return () => void set.delete(cb);
  }, []);
  const player = useMemo(() => {
    const m = new Map(room?.players.map((p) => [p.id, p]));
    return (id: string) => m.get(id) ?? GHOST;
  }, [room]);

  return { room, view, online, kicked, toast, setToast, cmd, send, leave, on, player };
}

/** Tiene acceso lo schermo finché la pagina è visibile (serve HTTPS). */
export function useWakeLock() {
  useEffect(() => {
    let lock: any;
    const ask = async () => {
      try {
        if (document.visibilityState === 'visible') lock = await (navigator as any).wakeLock?.request('screen');
      } catch {}
    };
    ask();
    document.addEventListener('visibilitychange', ask);
    return () => {
      document.removeEventListener('visibilitychange', ask);
      lock?.release?.().catch(() => {});
    };
  }, []);
}
