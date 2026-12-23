'use client';
import { useEffect, useState } from 'react';
import type { PhoneProps } from '@/lib/props';
import { buzz } from '@/lib/sfx';
import { TEAM_COLORS } from '@/lib/types';
import { Joystick } from '@/ui/bits';

export default function Phone({ view: v, me, send, on, room }: PhoneProps) {
  const [n, setN] = useState<number>(v.n);
  const [cool, setCool] = useState(false);
  useEffect(() => {
    const a = on('got', (d) => (buzz(20), setN(d.n)));
    const b = on('ouch', (d) => (buzz([90, 40, 90]), setN(d.n)));
    return () => (a(), b());
  }, [on]);
  return (
    <div className="pilot">
      <p className="lead">{n} {n === 1 ? 'moneta' : 'monete'}</p>
      <Joystick color={room.settings.teams ? TEAM_COLORS[me.team] : me.color} onMove={(x, y) => send({ t: 'm', x, y })} />
      <button className="btn wide" disabled={cool} onPointerDown={() => {
        send({ t: 'dash' });
        setCool(true);
        setTimeout(() => setCool(false), 2200);
      }}>{cool ? 'Scatto in ricarica' : 'Scatto!'}</button>
    </div>
  );
}
