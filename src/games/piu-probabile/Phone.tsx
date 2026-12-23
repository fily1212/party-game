'use client';
import type { PhoneProps } from '@/lib/props';
import { Note } from '@/ui/bits';

export default function Phone({ view: v, me, send, player }: PhoneProps) {
  if (v.phase === 'show') {
    const max = v.tally[0]?.[1] ?? 0;
    const mine = v.tally.find((x: any) => x[0] === me.id)?.[1] ?? 0;
    const ok = max > 1 && v.tally.some((x: any) => x[0] === v.mine && x[1] === max);
    return <Note icon={mine && mine === max ? '👑' : ok ? '🤝' : '🤷'} title={mine && mine === max ? 'Hanno scelto te!' : ok ? 'Con la maggioranza' : 'Voce fuori dal coro'}>{mine ? `${mine} ${mine === 1 ? 'voto' : 'voti'} per te.` : 'Nessun voto per te, per ora.'}</Note>;
  }
  return (
    <>
      <h2 className="ask">Chi è più probabile che {v.q}?</h2>
      <div className="decks">
        {v.ids.map((id: string) => (
          <button key={id} className={v.mine === id ? 'on' : ''} disabled={v.mine !== null} onClick={() => send({ id })}><span>{player(id).avatar}</span>{id === me.id ? 'Io!' : player(id).name}</button>
        ))}
      </div>
    </>
  );
}
