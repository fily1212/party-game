'use client';
import { useEffect, useRef, useState } from 'react';
import type { PhoneProps } from '@/lib/props';
import { buzz } from '@/lib/sfx';
import { Note } from '@/ui/bits';

export default function Phone({ view: v, me, send, on }: PhoneProps) {
  const held = useRef<number[]>([]);
  const [d, setD] = useState(0);
  const cur = useRef(0);
  useEffect(() => {
    const off = [on('coin', () => buzz(25)), on('fall', () => buzz([80, 40, 80]))];
    // Ripete la direzione: un messaggio perso non deve lasciare nessuno a correre nel vuoto.
    const t = setInterval(() => send({ t: 'k', d: cur.current }), 350);
    return () => (off.forEach((f) => f()), clearInterval(t));
  }, [on, send]);
  const move = (dir: number, down: boolean) => {
    held.current = held.current.filter((x) => x !== dir);
    if (down) held.current.push(dir);
    cur.current = held.current[held.current.length - 1] ?? 0;
    setD(cur.current);
    send({ t: 'k', d: cur.current });
  };
  if (!v.in) return <Note icon="🪢" title="Ti sei slegato">Rientri in cordata dal prossimo piano.</Note>;
  const arrow = (dir: number) => (
    <button
      aria-label={dir < 0 ? 'Sinistra' : 'Destra'}
      className={d === dir ? 'on' : ''}
      onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), move(dir, true))}
      onPointerUp={() => move(dir, false)}
      onPointerCancel={() => move(dir, false)}
    >{dir < 0 ? '◀' : '▶'}</button>
  );
  return (
    <div className="gamepad">
      <button className="jump" style={{ background: me.color }} onPointerDown={() => (buzz(15), send({ t: 'j' }))}><span>{me.avatar}</span>Salta</button>
      <div>{arrow(-1)}{arrow(1)}</div>
    </div>
  );
}
