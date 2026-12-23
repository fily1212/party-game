'use client';
import type { PhoneProps } from '@/lib/props';
import { Note } from '@/ui/bits';
import { Setup } from '../_shared/Setup';

export default function Phone({ view: v, me, send, player }: PhoneProps) {
  const boss = v.captain === me.id;
  const mine = v.star === me.id;
  const star = player(v.star);
  if (v.phase === 'setup' || v.phase === 'round')
    return <Setup decks={v.decks} chosen={v.chosen} boss={boss} again={v.phase === 'round'} captain={v.captain ? player(v.captain).name : ''} send={send} />;
  const end = boss && <button className="link" onClick={() => send({ t: 'end' })}>Finisci e vai ai punti</button>;
  if (v.phase === 'choose')
    return mine ? (
      <>
        <h2 className="ask">Che cosa scegli?</h2>
        <button className="btn wide" onClick={() => send({ t: 'pick', v: 'obbligo' })}>Obbligo</button>
        <button className="btn wide" onClick={() => send({ t: 'pick', v: 'verita' })}>Verità</button>
        {end}
      </>
    ) : <><Note icon={star.avatar} title={`${star.name} sta scegliendo`}>Preparate i pollici.</Note>{end}</>;
  if (v.phase === 'show')
    return (
      <>
        <Note icon="👍" title={`${v.up} su ${v.done.length}`}>{mine ? 'Il pubblico ha parlato.' : `Turno di ${star.name} chiuso.`}</Note>
        {(mine || boss) && <button className="btn wide" onClick={() => send({ t: 'next' })}>Avanti il prossimo</button>}
        {end}
      </>
    );
  return (
    <>
      <div className="secret"><small>{v.kind === 'obbligo' ? 'Obbligo' : 'Verità'} per {star.name}</small><strong className="long">{v.text}</strong></div>
      {mine
        ? <><p className="lead">Vai! Poi ti giudicano.</p><button className="btn ghost wide" onClick={() => send({ t: 'swap' })}>Cambia richiesta</button></>
        : v.voted ? <p className="lead">Voto dato. Aspetta gli altri.</p>
        : <div className="thumbs"><button onClick={() => send({ t: 'vote', v: true })}>👍<small>Promosso</small></button><button onClick={() => send({ t: 'vote', v: false })}>👎<small>Troppo facile</small></button></div>}
      {end}
    </>
  );
}
