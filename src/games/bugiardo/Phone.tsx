'use client';
import { useEffect, useState } from 'react';
import type { PhoneProps } from '@/lib/props';
import { Choices, Note, TextEntry } from '@/ui/bits';

export default function Phone({ view: v, me, send, on }: PhoneProps) {
  const [truth, setTruth] = useState(false);
  useEffect(() => on('truth', () => setTruth(true)), [on]);
  useEffect(() => setTruth(false), [v.n]);
  if (v.phase === 'write')
    return v.sent ? <Note icon="🤥" title="Bugia servita">“{v.sent}”</Note> : (
      <>
        <h2 className="ask">{v.q.replace('___', '…')}</h2>
        <TextEntry placeholder="La tua bugia" max={40} onSend={(text) => (setTruth(false), send({ t: 'lie', text }))} />
        {truth && <p className="lead">Questa è la verità! Inventane un’altra.</p>}
      </>
    );
  if (v.phase === 'vote')
    return (
      <>
        <h2 className="ask">Qual è quella vera?</h2>
        <Choices options={v.options.map((o: any, id: number) => ({ id, label: id === v.own ? `${o.text} (tua)` : o.text, off: id === v.own }))} value={v.mine} disabled={v.mine !== null} onPick={(i) => send({ t: 'vote', i })} />
      </>
    );
  const ok = v.mine !== null && v.options[v.mine]?.truth;
  const fooled = v.options.filter((o: any) => o.by.includes(me.id)).reduce((s: number, o: any) => s + o.votes.length, 0);
  return <Note icon={ok ? '🧠' : '🪤'} title={ok ? 'Hai trovato la verità!' : 'Ci sei cascato'}>{fooled ? `La tua bugia ha ingannato ${fooled} ${fooled === 1 ? 'persona' : 'persone'}.` : 'Nessuno ha creduto alla tua bugia.'}</Note>;
}
