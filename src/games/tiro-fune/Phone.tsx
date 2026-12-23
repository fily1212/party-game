'use client';
import { useEffect, useRef, useState } from 'react';
import { serverNow } from '@/lib/net';
import type { PhoneProps } from '@/lib/props';
import { buzz } from '@/lib/sfx';
import { TEAM_COLORS } from '@/lib/types';
import { useBeat } from '../_shared/useBeat';

export default function Phone({ view: v, me, send, on }: PhoneProps) {
  const [beats] = useState<number[]>(v.beats);
  const ring = useRef<HTMLDivElement>(null);
  const [msg, setMsg] = useState({ q: 0, combo: 0, k: 0 });
  useBeat(beats, (p) => ring.current && (ring.current.style.transform = `scale(${1.9 - 0.9 * p})`));
  useEffect(() => on('hit', (h) => {
    buzz(h.q > 0 ? 25 : [40, 40, 40]);
    setMsg((m) => ({ ...h, k: m.k + 1 }));
  }), [on]);
  return (
    <button className="bigpad" style={{ background: TEAM_COLORS[me.team] }} onPointerDown={() => send({ t: 'tap', at: Math.round(serverNow()) })}>
      <div className="beat"><div ref={ring} /><span>TIRA</span></div>
      <strong key={msg.k} className="pop">{msg.q === 0 ? 'Tocca quando il cerchio si chiude' : msg.q >= 3 ? `Perfetto! ${msg.combo > 2 ? `×${msg.combo}` : ''}` : msg.q > 0 ? 'Buono' : 'Fuori tempo'}</strong>
    </button>
  );
}
