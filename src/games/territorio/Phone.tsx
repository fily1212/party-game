'use client';
import { useEffect } from 'react';
import type { PhoneProps } from '@/lib/props';
import { buzz } from '@/lib/sfx';
import { TEAM_COLORS } from '@/lib/types';
import { Joystick } from '@/ui/bits';

export default function Phone({ me, send, on, room }: PhoneProps) {
  useEffect(() => on('gift', () => buzz([30, 30, 120])), [on]);
  return (
    <div className="pilot">
      <p className="lead">Guarda la TV e colora</p>
      <Joystick color={room.settings.teams ? TEAM_COLORS[me.team] : me.color} onMove={(x, y) => send({ t: 'm', x, y })} />
    </div>
  );
}
