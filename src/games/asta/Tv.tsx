'use client';
import { useEffect } from 'react';
import type { TvProps } from '@/lib/props';
import { sfx } from '@/lib/sfx';
import { Chip } from '@/ui/bits';

export default function Tv({ view: v, room, player }: TvProps) {
  useEffect(() => { if (v.phase === 'show') (v.v > 0 ? sfx.good : sfx.bad)(); }, [v.phase, v.v]);
  const show = v.phase === 'show';
  return (
    <div className="quiz">
      <p className="count">Pacco {v.n} di {v.total}</p>
      <div className={`parcel ${show ? 'open' : ''}`}>{show ? (v.v > 0 ? '🎁' : v.v < 0 ? '💩' : '🧱') : '📦'}</div>
      <h1>{show ? v.what : `“${v.hint}”`}</h1>
      <p className="lead">{!show ? 'Quanto ci mettete?' : v.winner ? `${player(v.winner).name} paga ${v.bids[0][1]} monete e incassa ${v.v > 0 ? '+' : ''}${v.v} punti` : 'Nessuno ha puntato. Il pacco torna al mittente.'}</p>
      <div className="chips">
        {room.participants.map((id) => {
          const bid = show && v.bids.find((b: any) => b[0] === id);
          return <Chip key={id} p={player(id)} dim={!show && !v.done.includes(id) && v.coins[id] > 0} className={id === v.winner ? 'now' : ''}><span>{bid ? `puntava ${bid[1]}` : `🪙 ${v.coins[id]}`}</span><b>{v.pts[id]}</b></Chip>;
        })}
      </div>
    </div>
  );
}
