'use client';
import type { PhoneProps } from '@/lib/props';
import { Choices, Note, TextEntry } from '@/ui/bits';

export default function Phone({ view: v, send }: PhoneProps) {
  if (v.phase === 'write')
    return v.sent ? <Note icon="✍️" title="Servita!">“{v.sent}”</Note> : (
      <><h2 className="ask">{v.q.replace('___', '…')}</h2><TextEntry multiline placeholder="Il tuo finale" max={80} onSend={(text) => send({ t: 'text', text })} /></>
    );
  if (v.phase === 'vote')
    return <><h2 className="ask">Quale fa più ridere?</h2><Choices options={v.cards.map((c: any, id: number) => ({ id, label: id === v.own ? `${c.text} (tua)` : c.text, off: id === v.own }))} value={v.mine} disabled={v.mine !== null} onPick={(i) => send({ t: 'vote', i })} /></>;
  const got = v.own >= 0 ? v.cards[v.own].votes.length : 0;
  return <Note icon={got ? '😂' : '🦗'} title={got ? `${got} ${got === 1 ? 'voto' : 'voti'} per te` : 'Si sentono i grilli'} />;
}
