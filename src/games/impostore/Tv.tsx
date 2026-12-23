'use client';
import type { TvProps } from '@/lib/props';
import { Chip, Face, Waiting } from '@/ui/bits';

export default function Tv({ view: v, player }: TvProps) {
  return (
    <div className="quiz">
      <p className="count">Manche {v.n} di {v.total}. Tema: <b>{v.theme}</b></p>
      {v.phase === 'read' && <><h1>Leggete la parola sul telefono. Senza farla vedere.</h1><Waiting ids={v.order} done={v.done} player={player} /></>}
      {v.phase === 'talk' && (
        <>
          <Face p={player(v.speaker)} size={5} />
          <h1>{player(v.speaker).name}, dai un indizio ad alta voce</h1>
          <div className="chips">{v.order.map((id: string, i: number) => <Chip key={id} p={player(id)} dim={i > v.turn} className={i === v.turn ? 'now' : ''} />)}</div>
        </>
      )}
      {v.phase === 'vote' && <><h1>Chi è l’impostore? Discutete e votate.</h1><Waiting ids={v.order} done={v.done} player={player} /></>}
      {v.phase === 'guess' && <><Face p={player(v.fake)} size={5} /><h1>Beccato! {player(v.fake).name} può salvarsi indovinando la parola</h1></>}
      {v.phase === 'show' && (
        <>
          <Face p={player(v.fake)} size={5} />
          <h1>L’impostore era {player(v.fake).name}. La parola era “{v.word}”.</h1>
          <p className="lead">{!v.caught ? 'L’ha fatta franca.' : v.saved ? 'Scoperto, ma ha indovinato la parola.' : 'Scoperto e affondato.'}</p>
          <div className="chips">{v.votes.map(([a, b]: string[]) => <Chip key={a} p={player(a)}><span>ha votato {player(b).name}</span></Chip>)}</div>
        </>
      )}
    </div>
  );
}
