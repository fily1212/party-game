'use client';
import { useEffect } from 'react';
import type { TvProps } from '@/lib/props';
import { sfx } from '@/lib/sfx';
import { Face, Waiting } from '@/ui/bits';

export default function Tv({ view: v, room, player }: TvProps) {
  useEffect(() => { if (v.phase === 'show') sfx.good(); }, [v.phase]);
  return (
    <div className="quiz">
      <p className="count">{v.n} di {v.total}</p>
      <h1>Chi è più probabile che {v.q}?</h1>
      {v.phase === 'vote' ? <Waiting ids={room.participants} done={v.done} player={player} /> : (
        <div className="bars">
          {v.tally.length === 0 && <p className="lead">Nessuno ha avuto il coraggio di votare.</p>}
          {v.tally.slice(0, 6).map(([id, c]: any) => (
            <div key={id} className={c === v.tally[0][1] ? 'top' : ''}>
              <Face p={player(id)} />
              <strong>{player(id).name}</strong>
              <span>{v.votes.filter((x: any) => x[1] === id).map(([by]: any) => <Face key={by} p={player(by)} size={0.75} />)}</span>
              <b>{c}</b>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
