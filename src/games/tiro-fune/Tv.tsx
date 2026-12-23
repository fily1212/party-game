'use client';
import { useEffect, useRef, useState } from 'react';
import { sfx } from '@/lib/sfx';
import type { TvProps } from '@/lib/props';
import { Face } from '@/ui/bits';
import { useBeat } from '../_shared/useBeat';

export default function Tv({ view: v, player, on }: TvProps) {
  const [beats] = useState<number[]>(v.beats);
  const ring = useRef<HTMLDivElement>(null);
  const [hot, setHot] = useState<Record<string, number>>({});
  useBeat(beats, (p) => ring.current && (ring.current.style.transform = `scale(${1.9 - 0.9 * p})`), () => sfx.beat());
  useEffect(() => on('pull', ({ id, q }) => setHot((h) => ({ ...h, [id]: q }))), [on]);
  const side = (ids: string[], dir: number) => ids.map((id, i) => (
    <span key={id} className={`puller ${hot[id] > 0 ? 'ok' : ''}`} style={{ left: `calc(50% + ${dir * (13 + i * (34 / Math.max(4, ids.length)))}%)` }}><Face p={player(id)} size={2} /></span>
  ));
  return (
    <div className="tug">
      <div className="tug-field">
        <i className="tug-line l" /><i className="tug-line r" />
        <div className="tug-rope" style={{ transform: `translateX(${v.rope * 0.28}%)` }}>
          <b />
          {side(v.a, -1)}{side(v.b, 1)}
          <em />
        </div>
      </div>
      <div className="beat"><div ref={ring} /><span>{v.over ? '!' : 'Ora'}</span></div>
      <div className="tug-names"><strong style={{ background: '#d8382b' }}>Rossi</strong><strong style={{ background: '#2368b4' }}>Blu</strong></div>
    </div>
  );
}
