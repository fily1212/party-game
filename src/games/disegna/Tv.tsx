'use client';
import { useEffect, useRef } from 'react';
import type { TvProps } from '@/lib/props';
import { sfx } from '@/lib/sfx';
import { Chip, Face } from '@/ui/bits';
import { drawStroke, redraw, type Stroke } from './ink';

export default function Tv({ view: v, player, on }: TvProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Stroke[]>([]);
  useEffect(() => {
    strokes.current = (v.strokes as Stroke[]).map((s) => ({ ...s, p: [...s.p] }));
    redraw(ref.current!, strokes.current);
  }, [v]);
  useEffect(() => on('s', (m) => {
    const all = strokes.current;
    if (m.new || !all.length) all.push({ c: m.c, w: m.w, p: [...m.p] });
    const s = all[all.length - 1];
    const from = s.p.length;
    if (!m.new && from) s.p.push(...m.p);
    drawStroke(ref.current!.getContext('2d')!, s, m.new ? 0 : from);
  }), [on]);
  useEffect(() => on('got', sfx.good), [on]);
  const artist = player(v.artist);
  return (
    <div className="sketch">
      <div className="paper">
        <canvas ref={ref} width={1200} height={900} />
        {v.phase === 'pick' && <div className="splash small"><Face p={artist} size={2} /> {artist.name} sceglie la parola</div>}
        {v.phase === 'show' && <div className="splash small">Era: {v.word}</div>}
      </div>
      <aside>
        <p className="count">Turno {v.n} di {v.total}</p>
        <h2>Disegna {artist.name}</h2>
        {v.hint && <p className="mask">{[...v.hint].map((c: string, i: number) => <span key={i} className={c === '_' ? 'blank' : c === ' ' ? 'space' : ''}>{c === '_' ? '' : c}</span>)}</p>}
        <div className="col">{v.got.map((g: any) => <Chip key={g.id} p={player(g.id)}><b>+{g.pts}</b></Chip>)}</div>
        <ul className="tries">{v.tries.map((t: any, i: number) => <li key={i}><b>{player(t.id).name}</b> {t.text}</li>)}</ul>
      </aside>
    </div>
  );
}
