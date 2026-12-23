'use client';
import type { PhoneProps } from '@/lib/props';
import { Choices, Note } from '@/ui/bits';

export default function Phone({ view: v, me, send, player }: PhoneProps) {
  const mine = v.actor === me.id;
  if (v.phase === 'show') return <Note icon={mine ? '🎭' : v.mine === v.right ? '👂' : '🙉'} title={mine ? `Ti hanno capito in ${v.votes.filter((x: any) => x[1] === v.right).length}` : v.mine === v.right ? 'Orecchio fino!' : 'Hai frainteso'}>Era “{v.options[v.right]}”.</Note>;
  if (mine)
    return (
      <>
        <div className="secret"><small>Solo versi, niente parole</small><strong>{v.scene}</strong><span>Non far vedere lo schermo.</span></div>
        {v.phase === 'ready' ? <button className="btn wide" onClick={() => send({ t: 'go' })}>Comincio</button> : <p className="lead">Dacci dentro!</p>}
      </>
    );
  if (v.phase === 'ready') return <Note icon="🎧" title={`Tocca a ${player(v.actor).name}`}>Orecchie aperte.</Note>;
  return <><h2 className="ask">Che cosa senti?</h2><Choices options={v.options.map((label: string, id: number) => ({ id, label }))} value={v.mine} disabled={v.mine !== null} onPick={(a) => send({ a })} /></>;
}
