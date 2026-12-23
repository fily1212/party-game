'use client';
import { useEffect } from 'react';
import type { TvProps } from '@/lib/props';
import { serverNow } from '@/lib/net';
import { sfx } from '@/lib/sfx';
import { Chip, Face } from '@/ui/bits';

const NAMES: Record<string, string> = { tap: 'deve martellare lo schermo', shake: 'deve scuotere il telefono', calc: 'deve fare un conto', order: 'deve mettere in ordine i numeri', swipe: 'deve seguire le frecce' };

export default function Tv({ view: v, player, on }: TvProps) {
  useEffect(() => {
    const a = on('boom', sfx.boom);
    const b = on('pass', sfx.pop);
    return () => (a(), b());
  }, [on]);
  useEffect(() => {
    if (v.phase !== 'hot') return;
    // Il ticchettio accelera con il tempo passato, ma non rivela quando esplode.
    let t: any;
    const loop = () => {
      sfx.tick();
      t = setTimeout(loop, Math.max(180, 700 - (serverNow() - v.heat) / 45));
    };
    loop();
    return () => clearTimeout(t);
  }, [v.phase, v.heat]);
  const h = player(v.holder);
  return (
    <div className="quiz">
      <div className={`bomb ${v.phase}`}><span>{v.phase === 'boom' ? '💥' : '💣'}</span><Face p={h} size={3} /></div>
      <h1>{v.phase === 'ready' ? `Si comincia da ${h.name}` : v.phase === 'boom' ? `Boom! È saltato in aria ${h.name}` : `${h.name} ${NAMES[v.kind]}`}</h1>
      <div className="chips">
        {v.lives.map(([id, l]: [string, number]) => <Chip key={id} p={player(id)} dim={l <= 0} className={id === v.holder ? 'now' : ''}><span>{l > 0 ? '❤️'.repeat(l) : '☠️'}</span></Chip>)}
      </div>
    </div>
  );
}
