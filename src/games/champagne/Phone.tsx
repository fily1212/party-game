'use client';
import { useEffect, useRef } from 'react';
import type { PhoneProps } from '@/lib/props';
import { useShake } from '@/lib/sensors';
import { buzz } from '@/lib/sfx';
import { TEAM_COLORS } from '@/lib/types';
import { Note } from '@/ui/bits';

export default function Phone({ view: v, me, send }: PhoneProps) {
  const force = useRef(0);
  const live = useShake((f) => (force.current = Math.max(force.current, f)));
  useEffect(() => {
    const t = setInterval(() => {
      send({ v: Math.round(force.current * 100) / 100 });
      force.current *= 0.35;
    }, 200);
    return () => clearInterval(t);
  }, [send]);
  useEffect(() => { if (v.phase === 'still') buzz([80, 60, 80]); }, [v.phase]);
  if (v.phase === 'pop') return <Note icon={v.winner === me.team ? '🍾' : '🥲'} title={v.winner === null ? 'Pari!' : v.winner === me.team ? 'Tappo saltato!' : 'Hanno stappato loro'} />;
  const still = v.phase === 'still';
  return (
    <button
      className="bigpad"
      style={{ background: still ? '#1c1a17' : TEAM_COLORS[me.team] }}
      onPointerDown={() => !live && (force.current = Math.min(1, force.current + 0.45))}
    >
      <span className="arrow">{still ? '✋' : '🍾'}</span>
      <strong>{v.phase === 'ready' ? 'Pronti…' : still ? 'Fermo!' : live ? 'Scuoti!' : 'Tocca a raffica!'}</strong>
    </button>
  );
}
