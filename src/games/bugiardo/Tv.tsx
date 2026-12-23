'use client';
import { useEffect } from 'react';
import type { TvProps } from '@/lib/props';
import { sfx } from '@/lib/sfx';
import { Face, Waiting } from '@/ui/bits';

export default function Tv({ view: v, room, player }: TvProps) {
  useEffect(() => { if (v.phase === 'show') sfx.good(); }, [v.phase]);
  return (
    <div className={`quiz ${v.options.length > 6 ? 'dense' : ''}`}>
      <p className="count">{v.n} di {v.total}</p>
      <h1>{v.q.split('___').map((s: string, i: number) => <span key={i}>{i > 0 && <i className="gap" />}{s}</span>)}</h1>
      {v.phase === 'write' && <p className="lead">Inventate la bugia più credibile</p>}
      {v.phase !== 'write' && (
        <div className="answers">
          {v.options.map((o: any, i: number) => (
            <div key={i} className={`card answer ${v.phase === 'show' ? (o.truth ? 'right' : 'wrong') : ''}`}>
              <strong>{o.text}</strong>
              {v.phase === 'show' && <small>{o.truth ? 'La verità!' : o.by.length ? `Balla di ${o.by.map((id: string) => player(id).name).join(' e ')}` : 'Balla del gioco'}</small>}
              {v.phase === 'show' && <div>{o.votes.map((id: string) => <Face key={id} p={player(id)} />)}</div>}
            </div>
          ))}
        </div>
      )}
      {v.phase !== 'show' && <Waiting ids={room.participants} done={v.done} player={player} />}
    </div>
  );
}
