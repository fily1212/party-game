'use client';
import { useEffect } from 'react';
import type { TvProps } from '@/lib/props';
import { sfx } from '@/lib/sfx';
import { TEAM_COLORS, TEAM_NAMES } from '@/lib/types';
import { Face } from '@/ui/bits';
import { TeamBar } from '@/ui/Results';

export default function Tv({ view: v, player, on }: TvProps) {
  useEffect(() => {
    const a = on('ok', sfx.good);
    const b = on('pass', sfx.bad);
    return () => (a(), b());
  }, [on]);
  const p = player(v.who);
  return (
    <div className="quiz">
      <p className="count">Turno {v.n} di {v.total}</p>
      <TeamBar scores={v.tot} />
      <Face p={p} size={4.5} />
      <h1>{v.phase === 'ready' ? `${p.name}, telefono in fronte!` : v.phase === 'play' ? `${p.name}: ${v.ok}` : `${p.name} ne ha indovinate ${v.ok}`}</h1>
      <p className="lead"><span className="tag" style={{ background: TEAM_COLORS[v.team as 0 | 1] }}>{TEAM_NAMES[v.team as 0 | 1]}</span> {v.phase === 'show' ? '' : 'suggeriscono, gli altri controllano'}</p>
      {v.phase === 'show' && <div className="chips">{v.log.map((l: any, i: number) => <span key={i} className={`chip word ${l.ok ? 'ok' : 'dim'}`}>{l.ok ? '✓' : '×'} {l.w}</span>)}</div>}
    </div>
  );
}
