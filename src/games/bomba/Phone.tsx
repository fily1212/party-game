'use client';
import { useEffect, useRef, useState } from 'react';
import type { PhoneProps } from '@/lib/props';
import { useShake } from '@/lib/sensors';
import { buzz } from '@/lib/sfx';
import { Choices, Note } from '@/ui/bits';

export default function Phone({ view: v, me, send, on, player }: PhoneProps) {
  useEffect(() => on('boom', () => buzz([400, 80, 400])), [on]);
  useEffect(() => on('wrong', () => buzz([60, 40, 60])), [on]);
  const mine = !!v.task;
  useEffect(() => { if (mine) buzz(150); }, [mine]);
  if (v.phase === 'boom' && v.holder === me.id) return <Note icon="💥" title="Boom!">{v.lives > 0 ? 'Ti resta una vita.' : 'Sei fuori. Goditi lo spettacolo.'}</Note>;
  if (v.lives <= 0) return <Note icon="☠️" title="Sei fuori">Tifa per qualcuno. O contro.</Note>;
  if (v.task) return <div className="danger"><Task key={v.task.id} task={v.task} done={(a?: number) => send({ id: v.task.id, a })} /></div>;
  if (v.phase === 'ready' && v.holder === me.id) return <Note icon="💣" title="Parti tu, preparati!" />;
  return <Note icon="😌" title="Per ora sei salvo">La bomba ce l’ha {player(v.holder).name}.</Note>;
}

function Task({ task, done }: { task: any; done(a?: number): void }) {
  const [n, setN] = useState(0);
  const sent = useRef(false);
  const once = () => {
    if (!sent.current) (sent.current = true), done();
  };
  const force = useRef(0);
  const shaking = useShake((f) => {
    if (task.kind !== 'shake') return;
    force.current += f > 0.25 ? f : 0;
    setN(Math.min(100, Math.round(force.current * 7)));
    if (force.current * 7 >= 100) once();
  });
  const start = useRef<[number, number] | null>(null);

  if (task.kind === 'calc') return <><h2 className="ask">{task.q} = ?</h2><Choices options={task.options.map((o: number) => ({ id: o, label: o }))} onPick={(a) => done(a)} /></>;

  if (task.kind === 'order')
    return (
      <>
        <h2 className="ask">Tocca da 1 a 6</h2>
        <div className="keypad">{task.nums.map((k: number) => <button key={k} disabled={k <= n} onClick={() => k === n + 1 && (setN(k), k === 6 && once())}>{k}</button>)}</div>
      </>
    );

  if (task.kind === 'swipe') {
    const dir = task.dirs[Math.min(n, task.dirs.length - 1)];
    return (
      <div
        className="bigpad"
        onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), (start.current = [e.clientX, e.clientY]))}
        onPointerUp={(e) => {
          if (!start.current) return;
          const dx = e.clientX - start.current[0];
          const dy = e.clientY - start.current[1];
          start.current = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
          const d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? '→' : '←') : dy > 0 ? '↓' : '↑';
          if (d !== dir) return setN(0);
          setN(n + 1);
          if (n + 1 === task.dirs.length) once();
        }}
      >
        <span className="arrow">{dir}</span>
        <strong>Striscia il dito ({n}/{task.dirs.length})</strong>
      </div>
    );
  }
  // Senza sensore di movimento, scuotere diventa martellare.
  const taps = task.kind === 'tap' ? task.n : 14;
  if (task.kind === 'shake' && shaking) return <div className="bigpad"><span className="arrow">📳</span><strong>Scuoti! {n}%</strong></div>;
  return (
    <button className="bigpad" onPointerDown={() => (setN(n + 1), n + 1 >= taps && once())}>
      <span className="arrow">{Math.max(0, taps - n)}</span>
      <strong>Tocca, tocca, tocca!</strong>
    </button>
  );
}
