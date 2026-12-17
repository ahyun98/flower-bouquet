import { useEffect, useRef, useState } from 'react';
import { loadImage, fitCanvas } from '../lib/canvasImage';

// <img> 대신 캔버스에 그리는 썸네일 (object-fit: contain). 강제 다크모드 색 반전 방지용
export default function CanvasImg({ src, className }) {
  const ref = useRef(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const ro = new ResizeObserver(() => setTick((t) => t + 1));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadImage(src).then((img) => {
      if (cancelled || !ref.current) return;
      const { ctx, w, h, dpr } = fitCanvas(ref.current);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const s = Math.min(w / img.width, h / img.height);
      ctx.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
    }, () => {});
    return () => { cancelled = true; };
  }, [src, tick]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
