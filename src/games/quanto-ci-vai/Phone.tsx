'use client';
import { useEffect, useState } from 'react';
import type { PhoneProps } from '@/lib/props';
import { Note } from '@/ui/bits';

export default function Phone({ view: v, me, send }: PhoneProps) {
  const [s, setS] = useState('');
  useEffect(() => setS(''), [v.n]);
  if (!v.open) {
    const i = v.rank.findIndex((r: any) => r.id === me.id);
    return <Note icon={i === 0 ? '🎯' : '📏'} title={i < 0 ? 'Nessuna stima' : i === 0 ? 'La più vicina!' : `${i + 1}ª stima più vicina`}>{i < 0 ? 'La prossima volta butta lì un numero.' : `+${v.rank[i].pts}`}</Note>;
  }
  if (v.mine !== null) return <Note icon="🤞" title={v.unit ? v.mine.toLocaleString('it-IT') : String(v.mine)}>Stima inviata. Vediamo gli altri.</Note>;
  return (
    <>
      <h2 className="ask">{v.q}</h2>
      <output className="display">{s ? (v.unit ? Number(s).toLocaleString('it-IT') : s) : '?'} <small>{v.unit}</small></output>
      <div className="keypad">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'OK'].map((k) => (
          <button
            key={k}
            className={k === 'OK' ? 'ok' : ''}
            aria-label={k === '⌫' ? 'Cancella' : k}
            disabled={k === 'OK' && !s}
            onClick={() => (k === '⌫' ? setS(s.slice(0, -1)) : k === 'OK' ? send({ v: Number(s) }) : s.length < 9 && setS(String(Number(s + k))))}
          >{k}</button>
        ))}
      </div>
    </>
  );
}
