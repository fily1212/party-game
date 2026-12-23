'use client';
import { useEffect } from 'react';
import type { PhoneProps } from '@/lib/props';
import { buzz } from '@/lib/sfx';
import { Note } from '@/ui/bits';
import { PADS } from './pads';

export default function Phone({ view: v, send, on }: PhoneProps) {
  useEffect(() => on('wrong', () => buzz([120, 50, 120])), [on]);
  if (!v.alive || v.lost) return <Note icon="🫠" title="Fuori!">Hai superato {v.score} {v.score === 1 ? 'sequenza' : 'sequenze'}.</Note>;
  if (v.phase === 'watch') return <Note icon="📺" title="Guarda la TV">{v.len} colori da ricordare.</Note>;
  if (v.phase === 'show' || v.i === v.len) return <Note icon="✅" title="Giusta!">La prossima è più lunga.</Note>;
  return (
    <>
      <p className="lead">{v.i} di {v.len}</p>
      <div className="simon">
        {PADS.map((p, c) => <button key={c} aria-label={p.name} style={{ background: p.c }} onPointerDown={() => (buzz(20), send({ i: v.i, c }))}>{p.s}</button>)}
      </div>
    </>
  );
}
