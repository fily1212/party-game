'use client';
import { useEffect } from 'react';
import type { TvProps } from '@/lib/props';
import { sfx } from '@/lib/sfx';
import { Chip } from '@/ui/bits';

export default function Tv({ view: v, player, on }: TvProps) {
  useEffect(() => on('stop', sfx.boom), [on]);
  if (v.phase === 'write')
    return (
      <div className="quiz">
        <p className="count">Manche {v.n} di {v.total}</p>
        <p className="letter">{v.letter}</p>
        <h1>{v.stop ? `${player(v.stop).name} ha finito: dieci secondi!` : 'Riempite le caselle'}</h1>
        <div className="chips">{v.cats.map((c: string) => <span key={c} className="chip word"><span>{c}</span></span>)}</div>
      </div>
    );
  return (
    <div className="quiz">
      <h1>{v.phase === 'check' ? `Lettera ${v.letter}: qualcosa non torna? Contestate dal telefono` : `Lettera ${v.letter}, i punti`}</h1>
      <table className={`sheet ${v.rows.length > 8 ? 'small' : ''}`}>
        <thead><tr><th />{v.cats.map((c: string) => <th key={c}>{c}</th>)}{v.phase === 'show' && <th>Totale</th>}</tr></thead>
        <tbody>
          {v.rows.map((r: any) => (
            <tr key={r.id}>
              <td><Chip p={player(r.id)}>{v.phase === 'check' && v.done.includes(r.id) && <span>✓</span>}</Chip></td>
              {r.a.map((a: any, c: number) => (
                <td key={c} className={!a.valid || a.pts === 0 ? 'no' : a.doubts ? 'doubt' : ''}>{a.text || 'vuota'}{a.pts !== null ? <b> {a.pts}</b> : a.doubts > 0 && <b> {a.doubts} 👎</b>}</td>
              ))}
              {v.phase === 'show' && <td><b>{r.a.reduce((s: number, a: any) => s + a.pts, 0)}</b></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
