/*
  캔버스 그리기 공통
  삼성 인터넷 강제 다크모드는 <img>·SVG 속 이미지(특히 검정 리본)를 색 반전하지만
  <canvas>에 그린 내용은 그대로 둔다 → 미리보기·리본 카드는 캔버스로 그림
*/
const cache = new Map();

export function loadImage(src) {
  if (!cache.has(src)) {
    cache.set(src, new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    }));
  }
  return cache.get(src);
}

// 캔버스를 화면 크기 × 기기 배율로 맞추고 2D 컨텍스트 반환
export function fitCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * dpr)) canvas.width = Math.round(w * dpr);
  if (canvas.height !== Math.round(h * dpr)) canvas.height = Math.round(h * dpr);
  return { ctx: canvas.getContext('2d'), w, h, dpr };
}

// SVG transform 문자열 중 rotate(a x y) / translate(x y) 만 지원
export function applySvgTransform(ctx, transform) {
  if (!transform) return;
  const re = /(rotate|translate)\(([^)]*)\)/g;
  let m;
  while ((m = re.exec(transform))) {
    const n = m[2].trim().split(/[\s,]+/).map(Number);
    if (m[1] === 'rotate') {
      const [a, x = 0, y = 0] = n;
      ctx.translate(x, y);
      ctx.rotate((a * Math.PI) / 180);
      ctx.translate(-x, -y);
    } else {
      ctx.translate(n[0] || 0, n[1] || 0);
    }
  }
}
