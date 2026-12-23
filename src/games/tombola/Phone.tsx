'use client';
import { useEffect, useState } from 'react';
import type { PhoneProps } from '@/lib/props';
import { buzz } from '@/lib/sfx';

export default function Phone({ view: v, send, on }: PhoneProps) {
  const [miss, setMiss] = useState(0);
  const [won, setWon] = useState(false);
  useEffect(() => on('prize', () => {
    buzz([100, 50, 100, 50, 300]);
    setWon(true);
    setTimeout(() => setWon(false), 3000);
  }), [on]);
  useEffect(() => {
    if (!miss) return;
    const t = setTimeout(() => setMiss(0), 500);
    return () => clearTimeout(t);
  }, [miss]);
  const tap = (n: number) => {
    if (v.out.includes(n)) (buzz(25), send({ t: 'm', n }));
    else (buzz([40, 40]), setMiss(n));
  };
  return (
    <>
      <output className="display">{v.last ?? '…'}</output>
      <p className="lead">{won ? 'Premio tuo! 🎉' : v.over ? 'Partita chiusa' : v.smorfia ?? 'Si comincia'}</p>
      <div className="cartella">
        {v.card.flat().map((n: number, i: number) => n
          ? <button key={i} className={v.marks.includes(n) ? 'on' : miss === n ? 'miss' : ''} onClick={() => tap(n)}>{n}</button>
          : <i key={i} />)}
      </div>
      <p className="hint">Si gioca per: <b>{v.prizes[Math.min(4, v.prize)].name}</b></p>
    </>
  );
}
