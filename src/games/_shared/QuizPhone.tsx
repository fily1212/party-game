'use client';
import type { PhoneProps } from '@/lib/props';
import { Choices, Note } from '@/ui/bits';
import type { QuizView } from './quiz';

export default function QuizPhone({ view: v, send }: PhoneProps<QuizView>) {
  if (v.right !== null)
    return v.mine === v.right
      ? <Note icon="🎉" title={`Giusto! +${v.gained}`} />
      : <Note icon={v.mine === null ? '😴' : '🙃'} title={v.mine === null ? 'Tempo scaduto' : 'Sbagliato'}>Era “{v.options[v.right]}”.</Note>;
  return (
    <>
      <h2 className="ask">{v.q}</h2>
      <Choices options={v.options.map((label, id) => ({ id, label }))} value={v.mine} disabled={v.mine !== null} onPick={(a) => send({ a })} />
    </>
  );
}
