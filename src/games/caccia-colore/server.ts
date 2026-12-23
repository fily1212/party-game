import type { GameFactory } from '@/server/engine';
import { hex, match, type Rgb } from './color';

const COLORI: { name: string; rgb: Rgb }[] = [
  { name: 'rosso ciliegia', rgb: [190, 25, 45] }, { name: 'arancione zucca', rgb: [235, 120, 30] },
  { name: 'giallo limone', rgb: [240, 215, 50] }, { name: 'verde basilico', rgb: [60, 130, 50] },
  { name: 'verde menta', rgb: [140, 210, 175] }, { name: 'turchese', rgb: [40, 175, 180] },
  { name: 'celeste', rgb: [130, 185, 225] }, { name: 'blu notte', rgb: [30, 45, 100] },
  { name: 'viola melanzana', rgb: [90, 40, 105] }, { name: 'lilla', rgb: [185, 155, 210] },
  { name: 'rosa confetto', rgb: [240, 160, 185] }, { name: 'fucsia', rgb: [210, 40, 130] },
  { name: 'marrone cioccolato', rgb: [95, 55, 35] }, { name: 'beige biscotto', rgb: [215, 180, 135] },
  { name: 'bordeaux', rgb: [110, 25, 40] }, { name: 'verde oliva', rgb: [120, 120, 45] },
  { name: 'grigio cemento', rgb: [140, 140, 138] }, { name: 'oro', rgb: [200, 155, 50] },
];
const ROUNDS = 4;

const caccia: GameFactory = (ctx) => {
  const list = ctx.draw('colori', COLORI, ROUNDS);
  const score: Record<string, number> = {};
  let n = -1;
  let phase: 'hunt' | 'show' = 'hunt';
  let shots = new Map<string, { rgb: Rgb; img: string | null; pts: number }>();

  const next = () => {
    n++;
    if (n >= list.length) return ctx.finish(score);
    phase = 'hunt';
    shots = new Map();
    ctx.phase(35_000, show);
  };
  const show = () => {
    phase = 'show';
    for (const [id, s] of shots) score[id] = (score[id] || 0) + s.pts;
    ctx.phase(9000, next);
  };
  next();

  const base = () => ({ n: n + 1, total: list.length, phase, name: list[n]?.name, color: list[n] && hex(list[n].rgb), done: [...shots.keys()] });
  return {
    input(id, m) {
      if (phase !== 'hunt' || m.t !== 'shot' || !Array.isArray(m.rgb) || m.rgb.length !== 3) return;
      if (!m.rgb.every((v: unknown) => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 255)) return;
      const img = typeof m.img === 'string' && m.img.length < 30_000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(m.img) ? m.img : null;
      shots.set(id, { rgb: m.rgb, img, pts: match(m.rgb, list[n].rgb) });
      ctx.push();
    },
    tv: () => ({
      ...base(),
      shots: phase === 'show' ? [...shots].map(([id, s]) => ({ id, color: hex(s.rgb), img: s.img, pts: s.pts })).sort((a, b) => b.pts - a.pts) : [],
    }),
    player: (id) => ({ ...base(), mine: shots.has(id) ? { color: hex(shots.get(id)!.rgb), pts: phase === 'show' ? shots.get(id)!.pts : null } : null }),
  };
};
export default caccia;
