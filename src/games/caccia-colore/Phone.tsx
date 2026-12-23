'use client';
import { useEffect, useRef, useState } from 'react';
import type { PhoneProps } from '@/lib/props';
import { buzz } from '@/lib/sfx';
import { Note } from '@/ui/bits';

/** Ritaglia il centro e ne calcola il colore medio nel mirino. */
function sample(src: CanvasImageSource, w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = c.height = 160;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const side = Math.min(w, h) * 0.7;
  g.drawImage(src, (w - side) / 2, (h - side) / 2, side, side, 0, 0, 160, 160);
  const d = g.getImageData(64, 64, 32, 32).data;
  const sum = [0, 0, 0];
  for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) sum[k] += d[i + k];
  return { rgb: sum.map((v) => Math.round(v / (d.length / 4))), img: c.toDataURL('image/jpeg', 0.7) };
}

export default function Phone({ view: v, send }: PhoneProps) {
  const video = useRef<HTMLVideoElement>(null);
  const [cam, setCam] = useState<'wait' | 'on' | 'off'>('wait');
  useEffect(() => {
    let stream: MediaStream | null = null;
    let gone = false;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 640 } } });
        if (gone) return stream.getTracks().forEach((t) => t.stop());
        video.current!.srcObject = stream;
        await video.current!.play();
        setCam('on');
      } catch {
        if (!gone) setCam('off');
      }
    })();
    return () => {
      gone = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const snap = () => {
    const el = video.current!;
    if (!el.videoWidth) return;
    buzz(30);
    send({ t: 'shot', ...sample(el, el.videoWidth, el.videoHeight) });
  };
  const file = async (f?: File) => {
    if (!f) return;
    const im = new Image();
    im.src = URL.createObjectURL(f);
    try {
      await im.decode();
      send({ t: 'shot', ...sample(im, im.naturalWidth, im.naturalHeight) });
    } finally {
      URL.revokeObjectURL(im.src);
    }
  };
  const show = v.phase === 'show';
  return (
    <>
      {show && <Note icon="🎨" title={v.mine ? `Somiglianza ${v.mine.pts}%` : 'Nessuna foto'}>{`Era il color ${v.name}.`}</Note>}
      {/* Il video resta montato tra un colore e l'altro: riaccendere la fotocamera richiede secondi. */}
      <div className="finder" hidden={show || cam === 'off'}>
        <video ref={video} playsInline muted autoPlay />
        <i />
        <div className="finder-goal" style={{ background: v.color }}>{v.name}</div>
        {v.mine && <div className="finder-mine" style={{ background: v.mine.color }}>la tua</div>}
      </div>
      {!show && cam !== 'off' && <button className="btn wide" disabled={cam === 'wait'} onClick={snap}>{cam === 'wait' ? 'Accendo la fotocamera…' : v.mine ? 'Scatta di nuovo' : 'Scatta'}</button>}
      {!show && cam === 'off' && (
        <>
          <div className="finder-goal solo" style={{ background: v.color }}>{v.name}</div>
          <label className="btn wide">{v.mine ? 'Rifai la foto' : 'Fai una foto'}<input type="file" accept="image/*" capture="environment" hidden onChange={(e) => file(e.target.files?.[0])} /></label>
          <p className="hint">Metti l’oggetto al centro della foto.</p>
          {v.mine && <p className="lead">Foto inviata <span className="dot" style={{ background: v.mine.color }} /></p>}
        </>
      )}
    </>
  );
}
