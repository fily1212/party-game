'use client';
import type { TvProps } from '@/lib/props';
import { Chip, Waiting } from '@/ui/bits';

export default function Tv({ view: v, room, player }: TvProps) {
  return (
    <div className="quiz">
      <p className="count">{v.n} di {v.total}</p>
      <div className={`swatch ${v.phase}`} style={{ background: v.color }} />
      <h1>{v.phase === 'hunt' ? `Trovate qualcosa color ${v.name}!` : `Color ${v.name}`}</h1>
      {v.phase === 'hunt' ? (
        <Waiting ids={room.participants} done={v.done} player={player} />
      ) : (
        <div className="shots">
          {v.shots.length === 0 && <p className="lead">Nessuna foto. Alzatevi dal divano!</p>}
          {v.shots.map((s: any) => (
            <div key={s.id} className="card shot">
              {s.img && <img src={s.img} alt={`Foto di ${player(s.id).name}`} />}
              <i style={{ background: s.color }} />
              <Chip p={player(s.id)}><b>{s.pts}%</b></Chip>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
