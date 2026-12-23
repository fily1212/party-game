'use client';
import { useEffect, useRef } from 'react';
import type { TvProps } from '@/lib/props';
import { sfx } from '@/lib/sfx';
import { TEAM_COLORS, TEAM_NAMES } from '@/lib/types';
import { Chip } from '@/ui/bits';
import { H, W } from '../_shared/arena';
import { token, useArena } from '../_shared/useArena';

export default function Tv({ view: v, player, on, room }: TvProps) {
  const grid = useRef('');
  if (v.grid) grid.current = v.grid;
  const teams = room.settings.teams;
  const colors: string[] = teams ? [...TEAM_COLORS] : v.order.map((id: string) => player(id).color);
  useEffect(() => {
    const a = on('boom', sfx.boom);
    const b = on('fast', sfx.good);
    return () => (a(), b());
  }, [on]);
  const ref = useArena((g, at) => {
    g.fillStyle = '#e9d9ae';
    g.fillRect(0, 0, W, H);
    const s = grid.current;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i) - 48;
      if (!c) continue;
      g.fillStyle = colors[c - 1];
      g.fillRect((i % 64) * 25, Math.floor(i / 64) * 25, 25.5, 25.5);
    }
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const [x, y, k] of v.gifts) {
      g.beginPath();
      g.arc(x, y, 38, 0, 7);
      g.fillStyle = '#fbf3df';
      g.fill();
      g.lineWidth = 5;
      g.strokeStyle = '#1c1a17';
      g.stroke();
      g.fillStyle = '#1c1a17';
      g.font = '42px sans-serif';
      g.fillText(k === 'boom' ? '🧨' : '👟', x, y + 3);
    }
    for (const [id, px, py, fast] of v.men) {
      const [x, y] = at(id, px, py);
      const p = player(id);
      token(g, x, y, fast ? 38 : 32, teams ? TEAM_COLORS[p.team] : p.color, p.avatar, p.name);
    }
  });
  const pct = (n: number) => `${Math.round(((n || 0) / 2304) * 100)}%`;
  return (
    <div className="arena">
      <canvas ref={ref} />
      {!v.live && !Object.keys(v.count).length && <div className="splash">Pronti…</div>}
      <div className="chips">
        {teams
          ? [0, 1].map((t) => <span key={t} className="chip" style={{ background: TEAM_COLORS[t], color: '#fff' }}>&nbsp;{TEAM_NAMES[t]} <b>{pct(v.count[t + 1])}</b></span>)
          : v.order.map((id: string, i: number) => [id, v.count[i + 1] || 0]).sort((a: any, b: any) => b[1] - a[1]).map(([id, n]: any) => <Chip key={id} p={player(id)}><b>{pct(n)}</b></Chip>)}
      </div>
    </div>
  );
}
