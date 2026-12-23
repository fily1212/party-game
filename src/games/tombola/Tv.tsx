'use client';
import { useEffect } from 'react';
import type { TvProps } from '@/lib/props';
import { sfx } from '@/lib/sfx';
import { Face } from '@/ui/bits';

export default function Tv({ view: v, player, on }: TvProps) {
  useEffect(() => on('prize', sfx.win), [on]);
  useEffect(() => { if (v.last) sfx.pop(); }, [v.last]);
  return (
    <div className="tombola">
      <div className="board">
        {Array.from({ length: 90 }, (_, i) => i + 1).map((n) => <span key={n} className={n === v.last ? 'last' : v.out.includes(n) ? 'out' : ''}>{n}</span>)}
      </div>
      <aside>
        <p className="ball" key={v.last}>{v.last ?? '…'}</p>
        <h2>{v.over ? 'Tombola!' : v.smorfia ?? 'Preparate le cartelle'}</h2>
        <ul>
          {v.prizes.map((p: any, i: number) => (
            <li key={p.name} className={i === v.prize && !v.over ? 'now' : p.winners.length ? 'done' : ''}>
              {p.name}<span>{p.winners.map((id: string) => <Face key={id} p={player(id)} />)}</span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
