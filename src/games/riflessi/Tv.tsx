'use client';
import { useEffect } from 'react';
import type { TvProps } from '@/lib/props';
import { sfx } from '@/lib/sfx';
import { Chip } from '@/ui/bits';

export default function Tv({ view: v, player, room }: TvProps) {
  useEffect(() => { if (v.phase === 'go') sfx.beat(); }, [v.phase]);
  return (
    <div className={`quiz traffic ${v.phase === 'show' ? 'done' : v.phase === 'go' ? 'go' : v.phase === 'wait' && v.word !== 'Aspetta…' ? 'trap' : ''}`}>
      <p className="count">Turno {v.n} di {v.total}</p>
      {v.phase === 'show' ? (
        <>
          <h1>{v.times.length ? `${player(v.times[0][0]).name} in ${v.times[0][1]} millesimi` : 'Tutti bruciati!'}</h1>
          <div className="chips">
            {v.times.map(([id, ms]: any, i: number) => <Chip key={id} p={player(id)} className={i === 0 ? 'now' : ''}><b>{ms}</b></Chip>)}
            {v.burned.map((id: string) => <Chip key={id} p={player(id)} dim><span>bruciato</span></Chip>)}
          </div>
        </>
      ) : (
        <>
          <p className="signal">{v.word}</p>
          <div className="chips">{room.participants.map((id) => <Chip key={id} p={player(id)} dim={v.burned.includes(id)}>{v.burned.includes(id) && <span>bruciato</span>}</Chip>)}</div>
        </>
      )}
    </div>
  );
}
