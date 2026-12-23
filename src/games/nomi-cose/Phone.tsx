'use client';
import { useEffect, useRef, useState } from 'react';
import type { PhoneProps } from '@/lib/props';
import { buzz } from '@/lib/sfx';
import { Note } from '@/ui/bits';

export default function Phone(props: PhoneProps) {
  const { view: v, send, player } = props;
  if (v.phase === 'show') return <Note icon="📝" title={`${v.won} punti`}>Lettera {v.letter}.</Note>;
  if (v.phase === 'write') return <Sheet key={v.n} {...props} />;
  if (v.ok) return <Note icon="⚖️" title="Giudizio dato">Aspettiamo gli altri giudici.</Note>;
  return (
    <>
      <h2 className="ask">Tocca le risposte da bocciare</h2>
      {v.cats.map((cat: string, c: number) => (
        <div key={cat} className="judge">
          <p>{cat}</p>
          {v.rows.filter((r: any) => r.a[c].valid).map((r: any) => (
            <button key={r.id} aria-pressed={v.mine.includes(`${r.id}:${c}`)} className={v.mine.includes(`${r.id}:${c}`) ? 'on' : ''} onClick={() => send({ t: 'doubt', id: r.id, c })}>{player(r.id).avatar} {r.a[c].text}</button>
          ))}
        </div>
      ))}
      <button className="btn wide" onClick={() => send({ t: 'ok' })}>Fatto</button>
    </>
  );
}

function Sheet({ view: v, send, player }: PhoneProps) {
  const [a, setA] = useState<string[]>(v.sheet);
  const timers = useRef<Record<number, ReturnType<typeof setTimeout>>>({});
  useEffect(() => { if (v.stop) buzz([100, 60, 100]); }, [v.stop]);
  const set = (i: number, text: string) => {
    setA((x) => x.map((y, k) => (k === i ? text : y)));
    // Si salva mentre si scrive: allo scadere del tempo nulla va perso.
    clearTimeout(timers.current[i]);
    timers.current[i] = setTimeout(() => send({ t: 'a', i, text }), 250);
  };
  const stop = () => {
    a.forEach((text, i) => (clearTimeout(timers.current[i]), send({ t: 'a', i, text })));
    send({ t: 'stop' });
  };
  return (
    <>
      <p className="letter">{v.letter}</p>
      <div className="fields">
        {v.cats.map((c: string, i: number) => (
          <label key={c}>{c}<input value={a[i]} maxLength={24} autoComplete="off" autoCorrect="off" onChange={(e) => set(i, e.target.value)} /></label>
        ))}
      </div>
      {v.stop ? <p className="lead">{player(v.stop).name} ha finito, sbrigati!</p> : <button className="btn wide" disabled={a.some((x) => x.trim().length < 2)} onClick={stop}>Finito, stop!</button>}
    </>
  );
}
