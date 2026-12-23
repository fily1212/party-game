export const INK = ['#1c1a17', '#d8382b', '#2368b4', '#0e8a5a', '#f4b92e', '#f47b20', '#7a3fb0', '#f28cb1', '#8c4a2f', '#ffffff'];

export interface Stroke { c: number; w: number; p: number[] }

/** Coordinate 0-1000 in orizzontale; il foglio è 4:3, quindi 0-750 in verticale. */
export function drawStroke(g: CanvasRenderingContext2D, s: Stroke, from = 0) {
  const k = g.canvas.width / 1000;
  g.strokeStyle = g.fillStyle = INK[s.c] ?? INK[0];
  g.lineWidth = s.w * k;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  if (s.p.length === 2) {
    g.arc(s.p[0] * k, s.p[1] * k, (s.w * k) / 2, 0, 7);
    g.fill();
    return;
  }
  const i0 = Math.max(0, from - 2);
  g.moveTo(s.p[i0] * k, s.p[i0 + 1] * k);
  for (let i = i0 + 2; i < s.p.length; i += 2) g.lineTo(s.p[i] * k, s.p[i + 1] * k);
  g.stroke();
}
export function redraw(c: HTMLCanvasElement, strokes: Stroke[]) {
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  strokes.forEach((s) => drawStroke(g, s));
}
