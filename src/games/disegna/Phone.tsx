'use client';
import { useEffect, useRef, useState } from 'react';
import type { PhoneProps } from '@/lib/props';
import { buzz } from '@/lib/sfx';
import { Choices, Note, TextEntry } from '@/ui/bits';
import { INK, drawStroke, redraw, type Stroke } from './ink';

export default function Phone({ view: v, me, send, on, player }: PhoneProps) {
  const [miss, setMiss] = useState<string | null>(null);
  useEffect(() => on('miss', (m) => (buzz(m.close ? [30, 30, 30] : 60), setMiss(m.close ? 'Ci sei quasi!' : 'No, riprova.'))), [on]);
  useEffect(() => setMiss(null), [v.n]);
  const artist = v.artist === me.id;
  if (v.phase === 'show') return <Note icon="🖼️" title={`Era “${v.word}”`}>{artist ? `Hanno indovinato in ${v.got.length}.` : v.mine ? `+${v.mine}` : 'Stavolta è andata male.'}</Note>;
  if (v.phase === 'pick')
    return artist
      ? <><h2 className="ask">Che cosa disegni?</h2><Choices options={v.words.map((w: string) => ({ id: w, label: w }))} onPick={(w) => send({ t: 'pick', w })} /></>
      : <Note icon="✏️" title={`Tocca a ${player(v.artist).name}`}>Sta scegliendo la parola.</Note>;
  if (artist) return <Pad key={v.n} word={v.secret} initial={v.strokes} send={send} />;
  if (v.mine) return <Note icon="🎉" title="Indovinato!">+{v.mine}. Ora acqua in bocca.</Note>;
  return (
    <>
      <h2 className="ask">Che cos’è?</h2>
      <p className="mask">{[...v.hint].map((c: string, i: number) => <span key={i} className={c === '_' ? 'blank' : c === ' ' ? 'space' : ''}>{c === '_' ? '' : c}</span>)}</p>
      <TextEntry placeholder="Scrivi la risposta" max={40} onSend={(text) => send({ t: 'guess', text })} />
      <p className="lead" role="status">{miss}</p>
    </>
  );
}

function Pad({ word, initial, send }: { word: string; initial: Stroke[]; send: PhoneProps['send'] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Stroke[]>(initial.map((s) => ({ ...s, p: [...s.p] })));
  const buf = useRef<{ p: number[]; first: boolean }>({ p: [], first: false });
  const [c, setC] = useState(0);
  const [w, setW] = useState(8);
  useEffect(() => {
    redraw(ref.current!, strokes.current);
    const t = setInterval(flush, 45);
    return () => clearInterval(t);
  }, []);
  const flush = () => {
    const b = buf.current;
    const s = strokes.current[strokes.current.length - 1];
    if (!b.p.length || !s) return;
    // Il server accetta al massimo 400 numeri per messaggio.
    send({ t: 's', p: b.p.splice(0, 400), c: s.c, w: s.w, new: b.first });
    b.first = false;
  };
  const at = (e: { clientX: number; clientY: number }) => {
    const r = ref.current!.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * 1000), Math.round(((e.clientY - r.top) / r.height) * 750)];
  };
  const add = (pts: number[]) => {
    const s = strokes.current[strokes.current.length - 1];
    const from = s.p.length;
    s.p.push(...pts);
    buf.current.p.push(...pts);
    drawStroke(ref.current!.getContext('2d')!, s, from);
  };
  return (
    <div className="pad-draw">
      <p className="lead">Disegna: <b>{word}</b></p>
      <canvas
        ref={ref}
        width={1000}
        height={750}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          flush();
          strokes.current.push({ c, w, p: [] });
          buf.current = { p: [], first: true };
          add(at(e));
        }}
        onPointerMove={(e) => {
          if (!e.buttons || !strokes.current.length) return;
          const all = e.nativeEvent.getCoalescedEvents?.() ?? [];
          add((all.length ? all : [e.nativeEvent]).flatMap(at));
        }}
      />
      <div className="inks">
        {INK.map((k, i) => <button key={k} aria-label={i === 9 ? 'Gomma' : `Colore ${i + 1}`} className={c === i ? 'on' : ''} style={{ background: k }} onClick={() => (setC(i), setW(i === 9 ? 40 : 8))} />)}
      </div>
      <div className="tools">
        {[8, 20, 40].map((k) => <button key={k} className={`btn ghost ${w === k ? 'hot' : ''}`} onClick={() => setW(k)}>{k === 8 ? 'Fine' : k === 20 ? 'Medio' : 'Grosso'}</button>)}
        <button className="btn ghost" onClick={() => { flush(); strokes.current.pop(); redraw(ref.current!, strokes.current); send({ t: 'undo' }); }}>Annulla</button>
        <button className="btn ghost" onClick={() => { buf.current.p = []; strokes.current = []; redraw(ref.current!, []); send({ t: 'clear' }); }}>Pulisci</button>
      </div>
    </div>
  );
}
