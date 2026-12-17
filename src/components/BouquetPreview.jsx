import { useEffect, useMemo, useRef, useState } from 'react';
import { composeBouquet } from '../lib/compose';
import { imgUrl } from '../lib/catalog';
import { loadImage, fitCanvas, applySvgTransform } from '../lib/canvasImage';

/*
  꽃다발 미리보기 (캔버스)
  - 레이어 순서·위치는 compose.js 결과 그대로
  - 꽃·잎은 포장지 마스크 적용 (앞면 윗선 아래는 포장지 안쪽만)
  - 캔버스라 강제 다크모드에서도 그림 색이 뒤집히지 않음
*/
export default function BouquetPreview({ state, className }) {
  const { layers, viewBox, plantMask: pm } = useMemo(() => composeBouquet(state), [state]);
  const ref = useRef(null);
  const [tick, setTick] = useState(0);   // 크기 바뀌면 다시 그림

  useEffect(() => {
    const ro = new ResizeObserver(() => setTick((t) => t + 1));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const srcs = [...new Set([...layers.map((l) => l.src), ...(pm ? [pm.src] : [])])];
    Promise.all(srcs.map((s) => loadImage(imgUrl(s)).then((img) => [s, img], () => [s, null])))
      .then((pairs) => {
        if (cancelled || !ref.current) return;
        draw(ref.current, layers, viewBox, pm, new Map(pairs));
      });
    return () => { cancelled = true; };
  }, [layers, viewBox, pm, tick]);

  return <canvas ref={ref} className={className} role="img" aria-label="꽃다발 미리보기" />;
}

function draw(canvas, layers, viewBox, pm, imgs) {
  const { ctx, w, h, dpr } = fitCanvas(canvas);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!w || !h) return;

  // viewBox → 화면 (preserveAspectRatio="xMidYMid meet" 과 같게)
  const [vx, vy, vw, vh] = viewBox.split(/\s+/).map(Number);
  const s = Math.min(w / vw, h / vh);
  const ox = (w - vw * s) / 2 - vx * s;
  const oy = (h - vh * s) / 2 - vy * s;
  const base = (c) => c.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);

  const drawLayer = (c, l) => {
    const img = imgs.get(l.src);
    if (!img) return;
    c.save();
    if (l.clipBelow != null) {
      c.beginPath();
      c.rect(-5000, -5000, 10000, l.clipBelow + 5000);
      c.clip();
    }
    applySvgTransform(c, l.transform);
    c.drawImage(img, l.x, l.y, l.w, l.h);
    c.restore();
  };

  // 꽃·잎은 레이어 순서상 연속 → 별도 캔버스에 그려 마스크 후 합성
  const before = [], plants = [], after = [];
  for (const l of layers) (l.plant ? plants : plants.length ? after : before).push(l);

  base(ctx);
  before.forEach((l) => drawLayer(ctx, l));

  if (plants.length) {
    const pc = document.createElement('canvas');
    pc.width = canvas.width; pc.height = canvas.height;
    const p = pc.getContext('2d');
    base(p);
    plants.forEach((l) => drawLayer(p, l));
    const backImg = pm && imgs.get(pm.src);
    if (backImg) {
      // 마스크 = 앞면 윗선 위 전체 + 포장지 뒷면 모양
      const mc = document.createElement('canvas');
      mc.width = canvas.width; mc.height = canvas.height;
      const m = mc.getContext('2d');
      base(m);
      m.fillStyle = '#000';
      m.fillRect(-5000, -5000, 10000, pm.cutY + 5000);
      m.drawImage(backImg, pm.x, pm.y, pm.w, pm.h);
      p.setTransform(1, 0, 0, 1, 0, 0);
      p.globalCompositeOperation = 'destination-in';
      p.drawImage(mc, 0, 0);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(pc, 0, 0);
    base(ctx);
  }

  after.forEach((l) => drawLayer(ctx, l));
}
