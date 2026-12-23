'use client';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { serverNow } from '@/lib/net';
import { sfx } from '@/lib/sfx';
import type { PlayerInfo } from '@/lib/types';

export function useLeft(endsAt: number | null, every = 100): number {
  const [left, setLeft] = useState(() => (endsAt ? Math.max(0, endsAt - serverNow()) : 0));
  useEffect(() => {
    if (!endsAt) return setLeft(0);
    const f = () => setLeft(Math.max(0, endsAt - serverNow()));
    f();
    const t = setInterval(f, every);
    return () => clearInterval(t);
  }, [endsAt, every]);
  return left;
}

export function Timer({ endsAt, totalMs, loud }: { endsAt: number | null; totalMs: number; loud?: boolean }) {
  const left = useLeft(endsAt);
  const sec = Math.ceil(left / 1000);
  useEffect(() => {
    if (loud && totalMs > 8000 && sec > 0 && sec <= 5) sfx.tick();
  }, [sec, loud, totalMs]);
  if (!endsAt) return null;
  return (
    <div className={`timer ${sec <= 5 && totalMs > 8000 ? 'hot' : ''}`} role="timer">
      <div className="timer-track">
        <i style={{ transform: `scaleX(${totalMs ? Math.min(1, left / totalMs) : 0})` }} />
      </div>
      <b>{sec}</b>
    </div>
  );
}

export const Face = ({ p, size = 1 }: { p: PlayerInfo; size?: number }) => (
  <span className={`face ${p.connected ? '' : 'off'}`} style={{ background: p.color, fontSize: `${size}em` }}>
    {p.avatar}
  </span>
);

export const Chip = ({ p, children, dim, className = '' }: { p: PlayerInfo; children?: ReactNode; dim?: boolean; className?: string }) => (
  <span className={`chip ${dim ? 'dim' : ''} ${className}`}>
    <Face p={p} />
    <span className="chip-name">{p.name}</span>
    {children}
  </span>
);

/** Riga di giocatori: pieno chi ha già risposto. */
export const Waiting = ({ ids, done, player }: { ids: string[]; done: string[]; player(id: string): PlayerInfo }) => (
  <div className="chips">
    {ids.map((id) => (
      <Chip key={id} p={player(id)} dim={!done.includes(id)}>
        {done.includes(id) && <span aria-label="fatto">✓</span>}
      </Chip>
    ))}
  </div>
);

export const Card = ({ children, className = '', style }: { children: ReactNode; className?: string; style?: CSSProperties }) => (
  <div className={`card ${className}`} style={style}>
    {children}
  </div>
);

export const Note = ({ icon, title, children }: { icon?: string; title: string; children?: ReactNode }) => (
  <div className="note">
    {icon && <div className="note-icon">{icon}</div>}
    <h2>{title}</h2>
    {children && <p>{children}</p>}
  </div>
);

export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
export const OPT_COLORS = ['#d8382b', '#2368b4', '#f4b92e', '#7a3fb0', '#f47b20', '#0f8f86', '#c2185b', '#5a4632'];

/** Risposte a scelta sul telefono. */
export function Choices({ options, value, onPick, disabled }: {
  options: { id: number | string; label: ReactNode; off?: boolean }[];
  value?: number | string | null;
  onPick(id: any): void;
  disabled?: boolean;
}) {
  return (
    <div className="choices">
      {options.map((o, i) => (
        <button
          key={o.id}
          className={`choice ${value === o.id ? 'on' : ''}`}
          disabled={disabled || o.off}
          onClick={() => onPick(o.id)}
          style={{ '--c': OPT_COLORS[i % OPT_COLORS.length] } as CSSProperties}
        >
          <b>{LETTERS[i] ?? '•'}</b>
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export function TextEntry({ placeholder, max, onSend, label = 'Invia', keep, multiline, initial = '' }: {
  placeholder: string; max: number; label?: string; keep?: boolean; multiline?: boolean; initial?: string;
  onSend(text: string): void;
}) {
  const [v, setV] = useState(initial);
  const go = () => {
    if (!v.trim()) return;
    onSend(v.trim());
    if (!keep) setV('');
  };
  const common = {
    value: v, maxLength: max, placeholder, 'aria-label': placeholder,
    autoComplete: 'off', autoCorrect: 'off', autoCapitalize: 'sentences',
    onChange: (e: any) => setV(e.target.value),
  };
  return (
    <form className="entry" onSubmit={(e) => (e.preventDefault(), go())}>
      {multiline ? <textarea rows={3} {...common} /> : <input enterKeyHint="send" {...common} />}
      <button className="btn" disabled={!v.trim()}>{label}</button>
    </form>
  );
}

/** Levetta virtuale: manda x,y tra -1 e 1, al massimo 20 volte al secondo. */
export function Joystick({ onMove, color }: { onMove(x: number, y: number): void; color: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const cur = useRef({ x: 0, y: 0 });
  const sent = useRef({ x: 0, y: 0, at: 0 });
  const cb = useRef(onMove);
  cb.current = onMove;
  useEffect(() => {
    const t = setInterval(() => {
      const { x, y } = cur.current;
      const s = sent.current;
      // Ripete ogni tanto la posizione, nel caso un messaggio si sia perso.
      if (x !== s.x || y !== s.y || Date.now() - s.at > 400) {
        sent.current = { x, y, at: Date.now() };
        cb.current(x, y);
      }
    }, 50);
    return () => clearInterval(t);
  }, []);
  const set = (x: number, y: number) => {
    cur.current = { x, y };
    setPos({ x, y });
  };
  const move = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    const half = r.width / 2;
    let x = (e.clientX - r.left - half) / (half * 0.7);
    let y = (e.clientY - r.top - half) / (half * 0.7);
    const d = Math.hypot(x, y);
    if (d > 1) (x /= d), (y /= d);
    set(Math.round(x * 100) / 100, Math.round(y * 100) / 100);
  };
  return (
    <div
      ref={box}
      className="stick"
      onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), move(e))}
      onPointerMove={(e) => e.buttons && move(e)}
      onPointerUp={() => set(0, 0)}
      onPointerCancel={() => set(0, 0)}
    >
      <i style={{ background: color, transform: `translate(${pos.x * 70}%, ${pos.y * 70}%)` }} />
    </div>
  );
}
