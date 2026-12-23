'use client';
import { useEffect } from 'react';
import type { TvProps } from '@/lib/props';
import { sfx } from '@/lib/sfx';
import { TEAM_COLORS } from '@/lib/types';
import { Chip } from '@/ui/bits';
import { H, W } from '../_shared/arena';
import { token, useArena } from '../_shared/useArena';

export default function Tv({ view: v, player, on, room }: TvProps) {
  useEffect(() => {
    const a = on('coin', sfx.coin);
    const b = on('ouch', sfx.bad);
    return () => (a(), b());
  }, [on]);
  const ref = useArena((g, at) => {
    g.fillStyle = '#e9d9ae';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#e1cd99';
    for (let x = 0; x < 16; x++) for (let y = x % 2; y < 9; y += 2) g.fillRect(x * 100, y * 100, 100, 100);
    for (const [x, y, val] of v.coins) {
      g.beginPath();
      g.arc(x, y, val > 1 ? 24 : 16, 0, 7);
      g.fillStyle = val > 1 ? '#d8382b' : '#f4b92e';
      g.fill();
      g.lineWidth = 4;
      g.strokeStyle = '#1c1a17';
      g.stroke();
      if (val > 1) {
        g.fillStyle = '#fff';
        g.font = '800 26px "Rubik Variable", sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('5', x, y + 2);
      }
    }
    v.balls.forEach((b: number[], i: number) => {
      const [x, y] = at('ball' + i, b[0], b[1]);
      g.beginPath();
      g.arc(x, y, 40, 0, 7);
      g.fillStyle = '#1c1a17';
      g.fill();
      g.beginPath();
      g.arc(x - 12, y - 14, 9, 0, 7);
      g.fillStyle = '#fbf3df';
      g.fill();
    });
    for (const [id, px, py, , stun, dash] of v.cars) {
      const [x, y] = at(id, px, py);
      const p = player(id);
      if (dash) {
        g.beginPath();
        g.arc(x, y, 52, 0, 7);
        g.fillStyle = 'rgba(255,255,255,.7)';
        g.fill();
      }
      token(g, x, y, 34, room.settings.teams ? TEAM_COLORS[p.team] : p.color, stun ? '😵' : p.avatar, p.name);
    }
  });
  return (
    <div className="arena">
      <canvas ref={ref} />
      {!v.live && <div className="splash">Pronti…</div>}
      <div className="chips">
        {[...v.cars].sort((a: any, b: any) => b[3] - a[3]).map((c: any) => <Chip key={c[0]} p={player(c[0])}><b>{c[3]}</b></Chip>)}
      </div>
    </div>
  );
}
