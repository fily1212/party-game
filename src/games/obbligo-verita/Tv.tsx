'use client';
import { useEffect } from 'react';
import type { TvProps } from '@/lib/props';
import { sfx } from '@/lib/sfx';
import { Chip, Face, Waiting } from '@/ui/bits';
import { DeckRow } from '../_shared/Setup';

export default function Tv({ view: v, room, player }: TvProps) {
  useEffect(() => { if (v.phase === 'show') (v.up ? sfx.good : sfx.bad)(); }, [v.phase, v.up]);
  const p = player(v.star);
  if (v.phase === 'setup' || v.phase === 'round')
    return (
      <div className="quiz">
        <h1>{v.phase === 'setup' ? 'Quanto volete rischiare?' : 'Giro finito. Ne fate un altro?'}</h1>
        <DeckRow decks={v.decks} chosen={v.chosen} />
        {v.phase === 'round' && <div className="chips">{Object.entries(v.score as Record<string, number>).sort((a, b) => b[1] - a[1]).map(([id, s]) => <Chip key={id} p={player(id)}><b>{s}</b></Chip>)}</div>}
        <p className="lead">{v.captain && `Sceglie ${player(v.captain).name} dal telefono`}</p>
      </div>
    );
  return (
    <div className="quiz">
      <Face p={p} size={4} />
      {v.phase === 'choose' ? <h1>{p.name}, obbligo o verità?</h1> : (
        <>
          <p className="lead"><span className="tag" style={{ background: v.kind === 'obbligo' ? '#d8382b' : '#2368b4' }}>{v.kind === 'obbligo' ? 'Obbligo' : 'Verità'}</span> per {p.name}</p>
          <h1>{v.text}</h1>
        </>
      )}
      {v.phase === 'act' && <Waiting ids={room.participants.filter((id) => id !== v.star)} done={v.done} player={player} />}
      {v.phase === 'show' && <p className="huge">{v.up} 👍 <small>su {v.done.length}</small></p>}
    </div>
  );
}
