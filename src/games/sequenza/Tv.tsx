'use client';
import { useEffect, useState } from 'react';
import type { TvProps } from '@/lib/props';
import { note } from '@/lib/sfx';
import { Chip } from '@/ui/bits';
import { PADS } from './pads';

export default function Tv({ view: v, room, player }: TvProps) {
  const [lit, setLit] = useState<number | null>(null);
  useEffect(() => {
    if (v.phase !== 'watch') return setLit(null);
    const ts: ReturnType<typeof setTimeout>[] = [];
    (v.seq as number[]).forEach((c, i) => {
      ts.push(setTimeout(() => (setLit(c), note(c)), 900 + i * v.step));
      // Uno stacco di buio, così due colori uguali di fila si contano.
      ts.push(setTimeout(() => setLit(null), 900 + i * v.step + v.step * 0.65));
    });
    return () => ts.forEach(clearTimeout);
  }, [v.phase, v.len]);
  return (
    <div className="quiz">
      <h1>{v.phase === 'watch' ? 'Guardate bene' : v.phase === 'play' ? 'Ripetete sul telefono!' : v.lost.length ? `Fuori ${v.lost.map((id: string) => player(id).name).join(', ')}` : 'Tutti giusti!'}</h1>
      {v.phase === 'show'
        ? <div className="seq">{v.seq.map((c: number, i: number) => <span key={i} style={{ background: PADS[c].c }}>{PADS[c].s}</span>)}</div>
        : <div className="simon">{PADS.map((p, i) => <span key={i} className={lit === i ? 'lit' : ''} style={{ background: p.c }}>{p.s}</span>)}</div>}
      <p className="count">{v.len} colori</p>
      <div className="chips">{room.participants.map((id) => <Chip key={id} p={player(id)} dim={!v.alive.includes(id) || v.lost.includes(id)}>{v.lost.includes(id) || !v.alive.includes(id) ? <span>fuori</span> : v.phase === 'play' && v.done.includes(id) && <span>✓</span>}</Chip>)}</div>
    </div>
  );
}
