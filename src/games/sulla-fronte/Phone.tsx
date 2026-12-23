'use client';
import { useEffect, useRef, useState } from 'react';
import type { PhoneProps } from '@/lib/props';
import { useTilt } from '@/lib/sensors';
import { buzz } from '@/lib/sfx';
import { Note } from '@/ui/bits';

export default function Phone({ view: v, me, send, player }: PhoneProps) {
  const mine = v.who === me.id;
  const armed = useRef(false);
  const [flash, setFlash] = useState<'ok' | 'pass' | null>(null);
  const act = (t: 'ok' | 'pass') => {
    send({ t, w: v.w });
    buzz(t === 'ok' ? 120 : [40, 40, 40]);
    setFlash(t);
  };
  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 700);
    return () => clearTimeout(t);
  }, [flash]);
  useTilt((up) => {
    if (!mine || v.phase !== 'play') return void (armed.current = false);
    // Si riarma solo quando il telefono torna verticale, così un cenno vale una volta sola.
    if (Math.abs(up) < 0.35) armed.current = true;
    else if (armed.current && Math.abs(up) > 0.7) {
      armed.current = false;
      act(up < 0 ? 'ok' : 'pass');
    }
  });
  if (!mine) {
    const p = player(v.who);
    return p.team === me.team
      ? <Note icon="🗣️" title={v.phase === 'show' ? `${v.ok} indovinate` : `Fai indovinare ${p.name}`}>Leggi la parola sul suo telefono. Vietato dirla.</Note>
      : <Note icon="🧐" title={`Tocca a ${p.name}`}>Controlla che non barino.</Note>;
  }
  if (v.phase === 'ready') return <><Note icon="🙈" title="Tocca a te!">Premi, metti il telefono in fronte con lo schermo verso i compagni. Giù la testa se indovini, su se passi.</Note><button className="btn wide" onClick={() => send({ t: 'go' })}>Sono in posizione</button></>;
  if (v.phase === 'show') return <Note icon="👏" title={`${v.ok} indovinate`} />;
  return (
    <div className={`forehead ${flash ?? ''}`}>
      <strong>{flash === 'ok' ? 'Giusta!' : flash === 'pass' ? 'Passo' : v.word}</strong>
      <div><button onClick={() => act('pass')}>Passo</button><button onClick={() => act('ok')}>Giusta</button></div>
    </div>
  );
}
