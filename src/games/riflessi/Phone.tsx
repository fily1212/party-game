'use client';
import { useEffect } from 'react';
import { serverNow } from '@/lib/net';
import type { PhoneProps } from '@/lib/props';
import { buzz } from '@/lib/sfx';
import { Note } from '@/ui/bits';

export default function Phone({ view: v, me, send }: PhoneProps) {
  useEffect(() => { if (v.burned) buzz([80, 40, 80]); }, [v.burned]);
  if (v.phase === 'show') return <Note icon={v.first ? '⚡' : v.ms !== null ? '⏱️' : v.burned ? '🔥' : '😴'} title={v.ms !== null ? `${v.ms} millesimi` : v.burned ? 'Troppo presto' : 'Ti sei addormentato'}>{v.first ? 'Il più veloce!' : ''}</Note>;
  if (v.burned) return <Note icon="🔥" title="Bruciato!">Aspetta il prossimo turno.</Note>;
  if (v.tapped) return <Note icon="👆" title="Toccato!" />;
  return (
    <button className="bigpad" style={{ background: me.color, color: '#1c1a17' }} onPointerDown={() => send({ t: 'tap', at: Math.round(serverNow()) })}>
      <span className="arrow">👀</span>
      <strong>Occhi sulla TV</strong>
    </button>
  );
}
