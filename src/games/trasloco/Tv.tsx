'use client';
import { useEffect, useRef } from 'react';
import type { TvProps } from '@/lib/props';
import { sfx } from '@/lib/sfx';
import { Chip } from '@/ui/bits';
import { useArena } from '../_shared/useArena';
import { CELL, FLOOR, LEVELS } from './levels';
import { CH, CW, PH, PW, REST } from './sim';

const INK = '#1c1a17';
const FY = FLOOR * CELL;

export default function Tv({ view: v, player, on }: TvProps) {
  const l = LEVELS[v.lv];
  const cam = useRef({ x: 0, k: 1.25, lv: -1 });
  useEffect(() => {
    const off = [on('coin', sfx.coin), on('open', sfx.good), on('fall', sfx.bad), on('goal', sfx.win)];
    return () => off.forEach((f) => f());
  }, [on]);

  const ref = useArena((g, at) => {
    const key = (id: string) => `${v.lv}:${id}`;
    const men = v.men.map(([id, x, y, d, ground]: any) => {
      const [sx, sy] = at(key(id), x, y);
      return { id, x: sx, y: sy, d, ground };
    });
    const [cx, cy] = at(key('cargo'), v.cargo[0], v.cargo[1]);

    // Chi spinge si accavalla nello stesso punto: in TV li si apre a ventaglio, così si vedono tutti.
    men.forEach((m: any, i: number) => {
      const same = men.slice(0, i).filter((o: any) => Math.abs(o.y - m.y) < 12 && Math.abs((o.x0 ?? o.x) - m.x) < 16).length;
      m.x0 = m.x;
      m.x -= Math.sign(cx - m.x || 1) * same * 20;
    });

    // Inquadra tutta la cordata e il mobile, allargando se serve.
    const xs = [...men.map((m: any) => m.x), cx];
    const lo = Math.min(...xs);
    const hi = Math.max(...xs);
    const k = Math.min(1.25, 1600 / (hi - lo + 520));
    const vw = 1600 / k;
    const tx = Math.max(0, Math.min(l.w * CELL - vw, (lo + hi) / 2 - vw / 2));
    const c = cam.current;
    if (c.lv !== v.lv) Object.assign(c, { x: tx, k, lv: v.lv });
    c.x += (tx - c.x) * 0.08;
    c.k += (k - c.k) * 0.08;

    g.fillStyle = '#bfe0dc';
    g.fillRect(0, 0, 1600, 900);
    g.save();
    g.translate(0, 900 * (1 - c.k));
    g.scale(c.k, c.k);
    g.translate(-c.x, 0);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.strokeStyle = INK;
    const box = (x: number, y: number, w: number, h: number, fill: string, line = 5) => {
      g.fillStyle = fill;
      g.fillRect(x, y, w, h);
      if (line) (g.lineWidth = line), g.strokeRect(x, y, w, h);
    };
    const label = (s: string, x: number, y: number, size = 30, color = INK) => {
      g.font = `800 ${size}px "Rubik Variable", sans-serif`;
      g.lineWidth = 7;
      g.strokeStyle = '#fbf3df';
      g.strokeText(s, x, y);
      g.fillStyle = color;
      g.fillText(s, x, y);
      g.strokeStyle = INK;
    };

    // Traguardo.
    g.fillStyle = 'rgba(244,185,46,.45)';
    g.fillRect(l.goal * CELL - CW / 2, 0, 230, FY);
    g.fillStyle = INK;
    g.font = '170px sans-serif';
    g.fillText('🚚', (l.goal + 3.2) * CELL, FY - 72);

    for (const [a, b] of l.floor) {
      box(a * CELL, FY, (b - a) * CELL, 420, '#0e5a46');
      g.fillStyle = '#1a7259';
      g.fillRect(a * CELL + 3, FY + 3, (b - a) * CELL - 6, 14);
    }
    for (const [x, w, id] of l.bridges) {
      if (v.open.includes(id)) box(x * CELL, FY, w * CELL, 24, '#a8763e');
      else {
        g.setLineDash([16, 14]);
        g.lineWidth = 4;
        g.strokeRect(x * CELL, FY, w * CELL, 24);
        g.setLineDash([]);
      }
    }
    for (const [x, row, w] of l.ledges) box(x * CELL, row * CELL, w * CELL, 18, '#a8763e');
    for (const [x, top, id] of l.gates) if (!v.open.includes(id)) box(x * CELL, top ? top * CELL : -200, 30, FY - (top ? top * CELL : -200), '#d8382b');
    for (const s of l.switches) {
      const [x, y] = [s.x * CELL, s.row * CELL];
      const done = v.open.includes(s.id);
      if (s.kind === 'leva') {
        g.lineWidth = 12;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + (done ? 26 : -26), y - 52);
        g.stroke();
        g.beginPath();
        g.arc(x + (done ? 26 : -26), y - 56, 15, 0, 7);
        g.fillStyle = done ? '#b5e34a' : '#d8382b';
        g.lineWidth = 5;
        g.fill();
        g.stroke();
      } else {
        const [, here, need] = v.plates.find((p: any) => p[0] === s.id);
        box(x - 105, y - (done ? 5 : 13), 210, done ? 5 : 13, done ? '#b5e34a' : '#f4b92e');
        if (!done) label(`${here}/${need} qui sopra`, x, y - 205, 32);
      }
    }
    for (const i of v.coins) {
      const [x, y] = l.coins[i];
      g.beginPath();
      g.arc(x * CELL, y * CELL, 16, 0, 7);
      g.fillStyle = '#f4b92e';
      g.lineWidth = 4;
      g.fill();
      g.stroke();
    }

    // Elastici: più sono tesi, più sono sottili e rossi.
    for (let i = 0; i + 1 < men.length; i++) {
      const [a, b] = [men[i], men[i + 1]];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const t = Math.max(0, Math.min(1, (d - REST) / 260));
      const sag = d < REST ? (REST - d) * 0.6 : 0;
      const [ay, by] = [a.y - PH / 2, b.y - PH / 2];
      g.beginPath();
      g.moveTo(a.x, ay);
      g.quadraticCurveTo((a.x + b.x) / 2, (ay + by) / 2 + sag, b.x, by);
      g.lineCap = 'round';
      g.lineWidth = 15 - t * 6;
      g.strokeStyle = INK;
      g.stroke();
      g.lineWidth = 8 - t * 5;
      g.strokeStyle = t > 0.55 ? '#d8382b' : '#f28cb1';
      g.stroke();
      g.strokeStyle = INK;
    }

    box(cx - CW / 2, cy - CH, CW, CH, '#fbf3df');
    g.font = '78px sans-serif';
    g.fillStyle = INK;
    g.fillText(l.cargo.emoji, cx, cy - CH / 2 + 5);
    if (v.cargo[3] > 1) label(`${Math.min(v.cargo[2], v.cargo[3])}/${v.cargo[3]} spingono`, cx, FY + 48, 32, v.cargo[2] >= v.cargo[3] ? '#0e5a46' : '#d8382b');

    for (const m of men) {
      const p = player(m.id);
      box(m.x - PW / 2, m.y - PH, PW, PH, p.color, 5);
      g.font = '32px sans-serif';
      g.fillStyle = INK;
      g.fillText(p.avatar, m.x + m.d * 3, m.y - PH / 2 + 3);
    }
    g.restore();
  });

  return (
    <div className="arena">
      <canvas ref={ref} />
      {v.phase === 'ready' && <div className="splash small">{l.name}: portate {l.cargo.name} al camion</div>}
      {v.phase === 'show' && <div className="splash">{v.won ? 'Consegnato!' : 'Tempo scaduto'}</div>}
      <div className="chips">{v.men.map((m: any) => <Chip key={m[0]} p={player(m[0])}><b>{m[5]}</b></Chip>)}</div>
    </div>
  );
}
