'use client';
import type { TvProps } from '@/lib/props';
import { Chip, Waiting } from '@/ui/bits';

const fmt = (v: number, unit: string) => (unit ? v.toLocaleString('it-IT') : String(v));

export default function Tv({ view: v, room, player }: TvProps) {
  return (
    <div className="quiz">
      <p className="count">{v.n} di {v.total}</p>
      <h1>{v.q}</h1>
      {v.open ? (
        <Waiting ids={room.participants} done={v.answered} player={player} />
      ) : (
        <>
          <p className="huge">{fmt(v.truth, v.unit)} <small>{v.unit}</small></p>
          <ol className={`table ${v.rank.length > 6 ? 'two' : ''}`}>
            {v.rank.map((r: any, i: number) => (
              <li key={r.id} className={i === 0 ? 'first' : ''}>
                <Chip p={player(r.id)} />
                <span className="tot">{fmt(r.v, v.unit)}</span>
                <span className="gain">+{r.pts}</span>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
