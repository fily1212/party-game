'use client';
import { useEffect } from 'react';
import type { TvProps } from '@/lib/props';
import { sfx } from '@/lib/sfx';
import { TEAM_COLORS, TEAM_NAMES } from '@/lib/types';
import { Face } from '@/ui/bits';

export default function Tv({ view: v, player, on }: TvProps) {
  useEffect(() => {
    const a = on('pop', sfx.cork);
    const b = on('still', sfx.bad);
    return () => (a(), b());
  }, [on]);
  const title = { ready: `Manche ${v.n}: telefoni in mano`, shake: 'Scuotete!', still: 'FERMI!', pop: v.winner === null ? 'Pari!' : `Stappano i ${TEAM_NAMES[v.winner as 0 | 1]}!` }[v.phase as string];
  return (
    <div className={`cellar ${v.phase}`}>
      <h1>{title}</h1>
      <div className="bottles">
        {[0, 1].map((t) => (
          <div key={t} className={`bottle ${v.phase === 'shake' && v.press[t] > 60 ? 'jitter' : ''} ${v.winner === t ? 'popped' : ''}`}>
            <svg viewBox="0 0 120 330" aria-hidden="true">
              <defs><clipPath id={`b${t}`}><path d="M46 40h28v70c0 26 36 30 36 80v116c0 12-8 20-20 20H30c-12 0-20-8-20-20V190c0-50 36-54 36-80z" /></clipPath></defs>
              <g clipPath={`url(#b${t})`}>
                <rect width="120" height="330" fill="#123d2a" />
                <rect width="120" height="330" fill="#f4b92e" style={{ transform: `translateY(${290 - v.press[t] * 2.9}px)` }} />
              </g>
              <path d="M46 40h28v70c0 26 36 30 36 80v116c0 12-8 20-20 20H30c-12 0-20-8-20-20V190c0-50 36-54 36-80z" fill="none" stroke="#1c1a17" strokeWidth="6" />
              <rect x="16" y="215" width="88" height="62" fill={TEAM_COLORS[t]} stroke="#1c1a17" strokeWidth="5" />
              <rect className="cork" x="44" y="12" width="32" height="34" rx="6" fill="#d9a066" stroke="#1c1a17" strokeWidth="5" />
            </svg>
            <strong>{TEAM_NAMES[t]} {'🏆'.repeat(v.wins[t])}</strong>
            <div>{v.teams[t].map((id: string) => <Face key={id} p={player(id)} />)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
