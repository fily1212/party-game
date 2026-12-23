export type Rgb = [number, number, number];

export const hex = (c: Rgb) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');

function lab([r, g, b]: Rgb): Rgb {
  const f = (v: number) => ((v /= 255) > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92);
  const [R, G, B] = [f(r), f(g), f(b)];
  const h = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = h((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047);
  const y = h(0.2126 * R + 0.7152 * G + 0.0722 * B);
  const z = h((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

/**
 * Somiglianza 0-100 come la percepisce l'occhio (distanza in CIELAB).
 * La luminosità conta la metà: in casa la luce la decide il lampadario, non il giocatore.
 */
export function match(a: Rgb, b: Rgb): number {
  const [p, q] = [lab(a), lab(b)];
  const d = Math.hypot((p[0] - q[0]) / 2, p[1] - q[1], p[2] - q[2]);
  return Math.max(0, Math.round(100 - d));
}
