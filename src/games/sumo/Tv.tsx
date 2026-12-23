'use client';
import { useEffect, useRef } from 'react';
import type { TvProps } from '@/lib/props';
import { sfx } from '@/lib/sfx';
import { TEAM_COLORS } from '@/lib/types';
import { Chip } from '@/ui/bits';
import { H, W } from '../_shared/arena';
import { token, useArena } from '../_shared/useArena';

export default function Tv({ view: v, player, on, room }: TvProps) {
  const fall = useRef(new Map<string, number>());
  useEffect(() => {
    const off = [on('hit', sfx.beat), on('out', sfx.bad)];
    return () => off.forEach((f) => f());
  }, [on]);
  const ref = useArena((g, at) => {
    g.fillStyle = '#2368b4';
    g.fillRect(0, 0, W, H);
    const ring = at('ring', v.ring, 0)[0];
    const disc = (r: number, c: string) => {
      g.beginPath();
      g.arc(W / 2, H / 2, Math.max(0, r), 0, 7);
      g.fillStyle = c;
      g.fill();
    };
    disc(ring + 14, '#1c1a17');
    disc(ring + 6, '#d8382b');
    disc(ring - 8, '#e9d9ae');
    disc(Math.min(70, ring - 8), '#e1cd99');
    for (const [id, px, py, out, dash] of v.men) {
      const [x, y] = at(`${v.n}:${id}`, px, py);
      const p = player(id);
      // Chi esce rimpicciolisce e sparisce in acqua.
      const now = performance.now();
      const key = `${v.n}:${id}`;
      if (out && !fall.current.has(key)) fall.current.set(key, now);
      const k = out ? 1 - (now - fall.current.get(key)!) / 700 : 1;
      if (k <= 0) continue;
      if (dash) {
        g.beginPath();
        g.arc(x, y, 52, 0, 7);
        g.fillStyle = 'rgba(255,255,255,.75)';
        g.fill();
      }
      token(g, x, y, 36 * k, room.settings.teams ? TEAM_COLORS[p.team] : p.color, out ? '😱' : p.avatar, out ? undefined : p.name);
    }
  });
  return (
    <div className="arena">
      <canvas ref={ref} />
      {v.phase === 'ready' && <div className="splash">Manche {v.n} di {v.total}</div>}
      {v.phase === 'show' && <div className="splash small">{v.winner.length ? `Resta in piedi ${v.winner.map((id: string) => player(id).name).join(', ')}` : 'Tutti a bagno!'}</div>}
      <div className="chips">{Object.entries(v.score as Record<string, number>).sort((a, b) => b[1] - a[1]).map(([id, s]) => <Chip key={id} p={player(id)} dim={v.men.some((m: any) => m[0] === id && m[3])}><b>{s}</b></Chip>)}</div>
    </div>
  );
}
