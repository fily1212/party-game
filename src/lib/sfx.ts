'use client';
// Effetti sonori sintetizzati: nessun file da scaricare.
let ac: AudioContext | null = null;
export function unlockAudio() {
  try {
    ac ??= new AudioContext();
    if (ac.state === 'suspended') ac.resume().catch(() => {});
  } catch {}
}
function tone(f: number, at: number, len: number, type: OscillatorType = 'triangle', vol = 0.18, to?: number) {
  if (!ac || ac.state !== 'running') return;
  const t = ac.currentTime + at;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + len);
}
function noise(len: number, vol = 0.4) {
  if (!ac || ac.state !== 'running') return;
  const buf = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const s = ac.createBufferSource();
  const g = ac.createGain();
  g.gain.value = vol;
  s.buffer = buf;
  s.connect(g).connect(ac.destination);
  s.start();
}
export const sfx = {
  tick: () => tone(1100, 0, 0.05, 'square', 0.05),
  pop: () => tone(520, 0, 0.12, 'triangle', 0.15, 880),
  coin: () => (tone(988, 0, 0.08, 'square', 0.06), tone(1319, 0.07, 0.18, 'square', 0.06)),
  good: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.2)),
  bad: () => tone(220, 0, 0.35, 'sawtooth', 0.1, 110),
  beat: () => tone(150, 0, 0.12, 'sine', 0.5, 60),
  boom: () => (noise(1.1, 0.6), tone(120, 0, 0.8, 'sine', 0.5, 30)),
  cork: () => (tone(300, 0, 0.09, 'sine', 0.5, 1400), noise(0.7, 0.2)),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.3)),
};
/** Quattro note fisse, una per colore. */
export const note = (i: number) => tone([330, 415, 494, 659][i] ?? 330, 0, 0.35, 'triangle', 0.25);
export const buzz = (p: number | number[]) => {
  try {
    navigator.vibrate?.(p);
  } catch {}
};
