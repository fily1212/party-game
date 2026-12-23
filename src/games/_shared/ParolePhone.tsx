'use client';
import type { PhoneProps } from '@/lib/props';
import { Note } from '@/ui/bits';
import type { ParoleView } from './parole';
import { Setup } from './Setup';

export default function ParolePhone({ view: v, me, send, player }: PhoneProps<ParoleView>) {
  const boss = v.captain === me.id;
  const mine = v.star === me.id;
  const guess = v.mode === 'indovina';
  const star = player(v.star);
  if (v.phase === 'setup' || v.phase === 'round')
    return <Setup decks={v.decks} chosen={v.chosen} boss={boss} again={v.phase === 'round'} captain={v.captain ? player(v.captain).name : ''} send={send} />;

  const end = boss && <button className="link" onClick={() => send({ t: 'end' })}>Finisci e vai ai punti</button>;
  if (v.phase === 'ready')
    return (
      <>
        <Note icon={mine ? '🫵' : star.avatar} title={mine ? 'Tocca a te!' : `Tocca a ${star.name}`}>
          {guess ? (mine ? 'Non sbirciare i telefoni degli altri.' : 'Sta per uscirti la parola: non fargliela vedere.') : mine ? 'La parola la vedrai solo tu.' : 'Preparati a indovinare.'}
        </Note>
        <button className="btn wide" onClick={() => send({ t: 'go' })}>Prima parola</button>
        {end}
      </>
    );
  const drives = guess ? v.crew.includes(me.id) : mine;
  return (
    <>
      {v.card ? (
        <div className="secret">
          <small>Parola {v.n} di {v.per}</small>
          <strong>{v.card.w}</strong>
          {v.card.no && <ul className="banned">{v.card.no.map((w) => <li key={w}>{w}</li>)}</ul>}
          {!drives && <span>{guess ? 'Stavolta suggeriscono gli altri: zitto e goditela.' : 'Controlla che non barino.'}</span>}
        </div>
      ) : (
        <Note icon={guess ? '👂' : '🙋'} title={guess ? 'Ascolta e indovina' : 'Grida la risposta!'}>{guess ? 'Dilla ad alta voce appena ce l’hai.' : `Fa tutto ${star.name}.`}</Note>
      )}
      {drives && (
        <>
          {guess
            ? <button className="btn wide" onClick={() => send({ t: 'ok', k: v.k })}>Indovinata!</button>
            : <><p className="lead">Chi ha indovinato?</p><div className="decks">{v.crew.map((id) => <button key={id} onClick={() => send({ t: 'ok', k: v.k, by: id })}><span>{player(id).avatar}</span>{player(id).name}</button>)}</div></>}
          <div className="tools">
            <button className="btn ghost" onClick={() => send({ t: 'pass', k: v.k })}>Nessuno, avanti</button>
            <button className="btn ghost" onClick={() => send({ t: 'swap', k: v.k })}>Cambia parola</button>
          </div>
        </>
      )}
      {end}
    </>
  );
}
