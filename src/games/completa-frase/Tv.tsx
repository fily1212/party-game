'use client';
import type { TvProps } from '@/lib/props';
import { Face, Waiting } from '@/ui/bits';

export default function Tv({ view: v, room, player }: TvProps) {
  const top = Math.max(1, ...v.cards.map((c: any) => c.votes?.length ?? 0));
  return (
    <div className={`quiz ${v.cards.length > 6 ? 'dense' : ''}`}>
      <p className="count">{v.n} di {v.total}</p>
      <h1>{v.q.split('___').map((s: string, i: number) => <span key={i}>{i > 0 && <i className="gap" />}{s}</span>)}</h1>
      {v.phase === 'write' && <p className="lead">Scrivete sul telefono. Vale tutto, purché faccia ridere.</p>}
      {v.phase === 'show' && v.cards.length < 2 && <p className="lead">Troppe poche risposte per votare.</p>}
      <div className="answers">
        {v.cards.map((c: any, i: number) => (
          <div key={i} className={`card answer ${v.phase === 'show' && c.votes.length === top ? 'right' : ''}`}>
            <strong>{c.text}</strong>
            {v.phase === 'show' && <small>{player(c.by).avatar} {player(c.by).name}</small>}
            {v.phase === 'show' && <div>{c.votes.map((id: string) => <Face key={id} p={player(id)} />)}</div>}
          </div>
        ))}
      </div>
      {v.phase !== 'show' && <Waiting ids={room.participants} done={v.done} player={player} />}
    </div>
  );
}
