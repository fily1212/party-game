'use client';
import { useEffect, type CSSProperties } from 'react';
import type { TvProps } from '@/lib/props';
import { sfx } from '@/lib/sfx';
import { Face, LETTERS, OPT_COLORS, Waiting } from '@/ui/bits';
import type { QuizView } from './quiz';

export default function QuizTv({ view: v, room, player }: TvProps<QuizView>) {
  useEffect(() => { if (v.right !== null) sfx.good(); }, [v.right]);
  return (
    <div className="quiz">
      <p className="count">{v.n} di {v.total}</p>
      <h1>{v.q}</h1>
      <div className="quiz-grid">
        {v.options.map((o, i) => (
          <div key={i} className={`quiz-opt ${v.right === null ? '' : i === v.right ? 'right' : 'wrong'}`} style={{ '--c': OPT_COLORS[i] } as CSSProperties}>
            <b>{LETTERS[i]}</b>
            <span>{o}</span>
            <div>{v.counts?.[i].map((id) => <Face key={id} p={player(id)} />)}</div>
          </div>
        ))}
      </div>
      {v.right === null && <Waiting ids={room.participants} done={v.answered} player={player} />}
    </div>
  );
}
