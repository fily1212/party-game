'use client';
import { useEffect } from 'react';
import type { TvProps } from '@/lib/props';
import { sfx } from '@/lib/sfx';
import { Chip, Face, Waiting } from '@/ui/bits';

export default function Tv({ view: v, room, player }: TvProps) {
  useEffect(() => { if (v.phase === 'show') sfx.good(); }, [v.phase]);
  const top = Math.max(1, ...v.shots.map((s: any) => s.votes.length));
  return (
    <div className="quiz">
      <p className="count">{v.n} di {v.total}</p>
      <h1>{v.q}</h1>
      {v.phase === 'show' && v.shots.length < 2 && <p className="lead">Troppo pochi selfie per votare.</p>}
      <div className={`selfies ${v.shots.length > 8 ? 'tiny' : v.shots.length > 4 ? 'mid' : ''}`}>
        {v.shots.map((s: any) => (
          <div key={s.id} className={`card shot ${v.phase === 'show' && s.votes.length === top ? 'best' : ''}`}>
            <img src={s.img} alt={`Selfie di ${player(s.id).name}`} />
            <Chip p={player(s.id)}><span>{s.votes.map((id: string) => <Face key={id} p={player(id)} size={0.7} />)}</span></Chip>
          </div>
        ))}
      </div>
      {v.phase !== 'show' && <Waiting ids={room.participants} done={v.done} player={player} />}
    </div>
  );
}
