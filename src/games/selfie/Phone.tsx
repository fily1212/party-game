'use client';
import type { PhoneProps } from '@/lib/props';
import { buzz } from '@/lib/sfx';
import { Note } from '@/ui/bits';
import { useCamera, withImage } from '../_shared/useCamera';

/** Quadrato centrale, a specchio come lo si vede sullo schermo. */
function crop(src: CanvasImageSource, w: number, h: number, mirror: boolean) {
  const c = document.createElement('canvas');
  c.width = c.height = 300;
  const g = c.getContext('2d')!;
  const side = Math.min(w, h);
  if (mirror) g.setTransform(-1, 0, 0, 1, 300, 0);
  g.drawImage(src, (w - side) / 2, (h - side) / 2, side, side, 0, 0, 300, 300);
  return c.toDataURL('image/jpeg', 0.65);
}

export default function Phone({ view: v, me, send, player }: PhoneProps) {
  const { video, cam } = useCamera('user');
  const snap = () => {
    const el = video.current!;
    if (!el.videoWidth) return;
    buzz(30);
    send({ t: 'shot', img: crop(el, el.videoWidth, el.videoHeight, true) });
  };
  const shoot = v.phase === 'shoot';
  return (
    <>
      {shoot && <h2 className="ask">{v.q}</h2>}
      <div className="finder" hidden={!shoot || cam === 'off'}><video className="mirror" ref={video} playsInline muted autoPlay /></div>
      {shoot && cam !== 'off' && <button className="btn wide" disabled={cam === 'wait'} onClick={snap}>{cam === 'wait' ? 'Accendo la fotocamera…' : v.sent ? 'Rifai il selfie' : 'Scatta'}</button>}
      {shoot && cam === 'off' && (
        <label className="btn wide">{v.sent ? 'Rifai il selfie' : 'Fatti un selfie'}
          <input type="file" accept="image/*" capture="user" hidden onChange={(e) => withImage(e.target.files?.[0], (im) => send({ t: 'shot', img: crop(im, im.naturalWidth, im.naturalHeight, false) }))} />
        </label>
      )}
      {shoot && v.sent && <p className="lead">Selfie inviato. Puoi rifarlo finché mancano gli altri.</p>}
      {v.phase === 'vote' && (
        <>
          <h2 className="ask">Qual è il migliore?</h2>
          <div className="decks">{v.ids.filter((id: string) => id !== me.id).map((id: string) => <button key={id} className={v.mine === id ? 'on' : ''} disabled={v.mine !== null} onClick={() => send({ t: 'vote', id })}><span>{player(id).avatar}</span>{player(id).name}</button>)}</div>
        </>
      )}
      {v.phase === 'show' && <Note icon={v.got ? '📸' : '🫥'} title={v.got ? `${v.got} ${v.got === 1 ? 'voto' : 'voti'} per te` : 'Incompreso'} />}
    </>
  );
}
