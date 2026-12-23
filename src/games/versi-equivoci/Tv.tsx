'use client';
import type { CSSProperties } from 'react';
import type { TvProps } from '@/lib/props';
import { Face, LETTERS, OPT_COLORS, Waiting } from '@/ui/bits';

export default function Tv({ view: v, room, player }: TvProps) {
  const p = player(v.actor);
  return (
    <div className="quiz">
      <p className="count">Turno {v.n} di {v.total}</p>
      <Face p={p} size={3.5} />
      <h1>{v.phase === 'ready' ? `${p.name} si schiarisce la voce…` : v.phase === 'act' ? `Che cosa sta facendo ${p.name}?` : v.options[v.right]}</h1>
      <div className="quiz-grid">
        {v.options.map((o: string, i: number) => (
          <div key={i} className={`quiz-opt ${v.phase !== 'show' ? '' : i === v.right ? 'right' : 'wrong'}`} style={{ '--c': OPT_COLORS[i] } as CSSProperties}>
            <b>{LETTERS[i]}</b><span>{o}</span>
            <div>{v.votes?.filter((x: any) => x[1] === i).map(([id]: any) => <Face key={id} p={player(id)} />)}</div>
          </div>
        ))}
      </div>
      {v.phase === 'act' && <Waiting ids={room.participants.filter((id) => id !== v.actor)} done={v.done} player={player} />}
    </div>
  );
}
