'use client';
import { useEffect, useState } from 'react';
import type { PhoneProps } from '@/lib/props';
import { Note } from '@/ui/bits';

export default function Phone({ view: v, me, send }: PhoneProps) {
  const [b, setB] = useState(0);
  useEffect(() => setB(0), [v.n]);
  const max = v.coins[me.id];
  if (v.phase === 'show') return v.winner === me.id ? <Note icon={v.v > 0 ? '🎁' : '💩'} title={`${v.v > 0 ? '+' : ''}${v.v} punti`}>{v.what}</Note> : <Note icon="🫥" title="Non è tuo">{v.v < 0 ? 'E meno male.' : 'Peccato.'}</Note>;
  if (max === 0) return <Note icon="💸" title="Sei al verde">Hai {v.pts[me.id]} punti. Ora si guarda.</Note>;
  if (v.mine !== null) return <Note icon="🤐" title={v.mine ? `Puntate ${v.mine} monete` : 'Hai passato'}>Vediamo gli altri.</Note>;
  const set = (x: number) => setB(Math.max(0, Math.min(max, x)));
  return (
    <>
      <h2 className="ask">“{v.hint}”</h2>
      <output className="display">{b} <small>su {max} monete</small></output>
      <input type="range" min={0} max={max} value={b} onChange={(e) => set(Number(e.target.value))} aria-label="Puntata" />
      <div className="tools">{[-10, -1, 1, 10].map((d) => <button key={d} className="btn ghost" onClick={() => set(b + d)}>{d > 0 ? `+${d}` : d}</button>)}</div>
      <button className="btn wide" onClick={() => send({ b })}>{b ? `Punta ${b}` : 'Passo'}</button>
    </>
  );
}
