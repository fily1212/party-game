'use client';
import { useEffect, useRef, useState } from 'react';

/** Fotocamera in diretta. `off` = non disponibile: si ripiega sulla foto singola. */
export function useCamera(facing: 'environment' | 'user') {
  const video = useRef<HTMLVideoElement>(null);
  const [cam, setCam] = useState<'wait' | 'on' | 'off'>('wait');
  useEffect(() => {
    let stream: MediaStream | null = null;
    let gone = false;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 640 } } });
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
  }, [facing]);
  return { video, cam };
}

/** Apre un file immagine e lo passa a `use` già decodificato. */
export async function withImage(f: File | undefined, use: (im: HTMLImageElement) => void) {
  if (!f) return;
  const im = new Image();
  im.src = URL.createObjectURL(f);
  try {
    await im.decode();
    use(im);
  } finally {
    URL.revokeObjectURL(im.src);
  }
}
