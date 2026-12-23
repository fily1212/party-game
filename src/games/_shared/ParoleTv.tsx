'use client';
import { useEffect } from 'react';
import type { TvProps } from '@/lib/props';
import { sfx } from '@/lib/sfx';
import { Chip, Face } from '@/ui/bits';
import type { ParoleView } from './parole';
import { DeckRow } from './Setup';

export default function ParoleTv({ view: v, player, on }: TvProps<ParoleView>) {
  useEffect(() => {
    const a = on('ok', sfx.good);
    const b = on('pass', sfx.pop);
    return () => (a(), b());
  }, [on]);
  const p = player(v.star);
  const guess = v.mode === 'indovina';
  if (v.phase === 'setup' || v.phase === 'round')
    return (
      <div className="quiz">
        <h1>{v.phase === 'setup' ? 'Di che cosa si parla?' : 'Giro finito. Ne fate un altro?'}</h1>
        <DeckRow decks={v.decks} chosen={v.chosen} />
        {v.phase === 'round' && <div className="chips">{Object.entries(v.score).sort((a, b) => b[1] - a[1]).map(([id, s]) => <Chip key={id} p={player(id)}><b>{s}</b></Chip>)}</div>}
        <p className="lead">{v.captain && `Sceglie ${player(v.captain).name} dal telefono`}</p>
      </div>
    );
  return (
    <div className="quiz">
      {v.phase === 'play' && <p className="count">Parola {v.n} di {v.per}</p>}
      <Face p={p} size={4.5} />
      <h1>{v.phase === 'ready' ? `Tocca a ${p.name}` : guess ? `${p.name} indovina` : `${p.name} vi fa indovinare`}</h1>
      {guess && <><p className="lead">Una parola a testa, in quest’ordine</p><div className="chips">{v.crew.map((id) => <Chip key={id} p={player(id)} />)}</div></>}
      {v.log.length > 0 && <div className="chips">{v.log.map((l, i) => <span key={i} className={`chip word ${l.by ? 'ok' : 'dim'}`}><span>{l.by ? '✓' : '×'} {l.w}</span></span>)}</div>}
    </div>
  );
}
