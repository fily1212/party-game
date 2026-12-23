'use client';
import type { PhoneProps } from '@/lib/props';
import { Choices, Note } from '@/ui/bits';

export default function Phone({ view: v, me, send, player }: PhoneProps) {
  const fake = v.role === 'fake';
  const card = (
    <div className={`secret ${fake ? 'fake' : ''}`}>
      <small>Tema: {v.theme}</small>
      <strong>{fake ? 'Sei l’impostore' : v.secret}</strong>
      <span>{fake ? 'Ascolta gli altri e bluffa.' : 'Non dirla e non farla vedere.'}</span>
    </div>
  );
  if (v.phase === 'read') return <>{card}<button className="btn wide" disabled={v.seen} onClick={() => send({ t: 'seen' })}>{v.seen ? 'Aspetta gli altri' : 'Ho letto'}</button></>;
  if (v.phase === 'talk')
    return <>{card}{v.speaker === me.id
      ? <><h2 className="ask">Tocca a te: di’ il tuo indizio</h2><button className="btn wide" onClick={() => send({ t: 'done' })}>Fatto</button></>
      : <p className="lead">Parla {player(v.speaker).name}</p>}</>;
  if (v.phase === 'vote')
    return <><h2 className="ask">Chi è l’impostore?</h2><Choices options={v.order.filter((id: string) => id !== me.id).map((id: string) => ({ id, label: `${player(id).avatar} ${player(id).name}` }))} value={v.mine} disabled={v.mine !== null} onPick={(id) => send({ t: 'vote', id })} /></>;
  if (v.phase === 'guess')
    return v.options ? <><h2 className="ask">Ti hanno scoperto! Qual era la parola?</h2><Choices options={v.options.map((w: string) => ({ id: w, label: w }))} onPick={(w) => send({ t: 'guess', w })} /></> : <Note icon="🫣" title="Preso!">Vediamo se indovina la parola.</Note>;
  return <Note icon={fake ? (v.caught ? '🚨' : '😎') : v.mine === v.fake ? '🔎' : '🤦'} title={fake ? (v.caught ? 'Ti hanno scoperto' : 'L’hai fatta franca!') : v.mine === v.fake ? 'Bel fiuto!' : v.mine ? 'Hai accusato un innocente' : 'Non hai votato'}>La parola era “{v.word}”.</Note>;
}
