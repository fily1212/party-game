'use client';
import { useEffect, useState } from 'react';
import type { PhoneProps } from '@/lib/props';
import { buzz } from '@/lib/sfx';
import { TEAM_COLORS } from '@/lib/types';
import { Joystick, Note } from '@/ui/bits';

export default function Phone({ view: v, me, send, on, room }: PhoneProps) {
  const [cool, setCool] = useState(false);
  useEffect(() => on('out', () => buzz(300)), [on]);
  if (v.phase === 'show') return <Note icon={v.won ? '🏆' : '🌊'} title={v.won ? 'Ring tuo!' : 'Manche finita'} />;
  if (v.out) return <Note icon="🌊" title="Splash!">Rientri dalla prossima manche.</Note>;
  return (
    <div className="pilot">
      <Joystick color={room.settings.teams ? TEAM_COLORS[me.team] : me.color} onMove={(x, y) => send({ t: 'm', x, y })} />
      <button className="btn wide" disabled={cool} onPointerDown={() => {
        send({ t: 'dash' });
        setCool(true);
        setTimeout(() => setCool(false), 1800);
      }}>{cool ? 'Riprendi fiato' : 'Carica!'}</button>
    </div>
  );
}
