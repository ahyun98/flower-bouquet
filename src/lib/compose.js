import { rng, shuffle } from './random';
import { flowerById, leafById, wrappingById, linerById, ribbonById, findColor } from './catalog';

/*
  꽃다발 레이어 계산 (SVG 좌표계 1000 × 1200)
  순서: 포장지 뒤 → 속지 → 잎 → 꽃 → 포장지 앞 → 리본
  모든 꽃·잎은 줄기 끝을 묶는 지점(NECK)에 모으고, 꽃머리 목표 위치를 향해 회전
*/
export const VIEW = { w: 1000, h: 1200 };
const NECK = { x: 500, y: 930 };
const FLOWER_SCALE = 0.5;
const SIZE_JITTER = 0.1;
// 그림 자체가 큰 꽃 보정 (해바라기 원본이 다른 꽃보다 약 1.5배 큼)
const FLOWER_SIZE = { sunflower: 0.6, tulip: 1.12, cotton: 0.7 };
// 꽃별로 더 깊이 꽂기 (원본 이미지 px). 튤립은 잎 때문에 기준점이 낮아 머리가 위로 솟음
const FLOWER_SINK = { tulip: 110 };   // 송이마다 ±10% 크기 변화
const LEAF_SCALE = 0.55;
const LINER_WIDTH = 0.74;   // 포장지 너비 대비 속지 너비
const LINER_RAISE = 140;    // 속지를 묶는 지점보다 위로 올리는 정도
// 포장지 너비 대비 리본 너비 (새틴 리본은 나비가 커서 작게)
const RIBBON_WIDTH = { ribbon1: 0.42, ribbon2: 0.3 };

// 포장지·리본을 고르지 않았을 때 줄기를 묶는 끈 (scripts/make-twine.py 로 생성)
// w·h: 이미지 크기, kx·ky: 매듭 위치 (표시 너비는 줄기 묶음 굵기에 맞춤)
const TWINE = {
  s: { src: 'twine/twine_s.webp', w: 480, h: 260, kx: 240, ky: 75 },
  m: { src: 'twine/twine_m.webp', w: 492, h: 365, kx: 248, ky: 112 },
  l: { src: 'twine/twine_l.webp', w: 506, h: 479, kx: 254, ky: 150 },
};
// 송이 수 → 끈 크기 (S 1송이용 / M 3~6송이용 / L 10송이 이상)
const twineSize = (n) => (n <= 2 ? 's' : n <= 9 ? 'm' : 'l');

// 송이 수 → 포장지 크기, 너비, 꽃 크기
const SIZES = [
  { max: 1, size: 'xs', width: 340, liner: 'single', rx: 70, flowerScale: 0.6 },    // 1송이 전용 초미니
  { max: 3, size: 's', width: 470, liner: 'single', rx: 90, flowerScale: 0.7 },    // 2~3송이: 꽃을 크게
  { max: 6, size: 's', width: 500, liner: 'single', rx: 120, flowerScale: 0.57 },
  { max: 9, size: 'm', width: 680, liner: 'medium2', rx: 175 },
  { max: Infinity, size: 'l', width: 800, liner: 'full1', rx: 225 },
];

// 포장지 크기별 속지 모양: S=single, M=medium2, L=full1
export const linerKindFor = (total) => pickSize(total).liner;
export const sizeFor = (total) => pickSize(total).size;

function pickSize(total) {
  return SIZES.find((s) => total <= s.max);
}

// 해당 크기가 없으면 가까운 크기로 (예: 포장지2 버건디는 s 없음)
function wrapImage(colorObj, size) {
  const order = { xs: ['xs', 's', 'm', 'l'], s: ['s', 'm', 'l'], m: ['m', 'l', 's'], l: ['l', 'm', 's'] }[size];
  for (const k of order) if (colorObj.sizes[k]) return colorObj.sizes[k];
  return null;
}

// 꽃머리 목표 위치: 해바라기씨 배열로 반타원 안에 고르게
function headTargets(n, rx, cy, rand) {
  const out = [];
  const ry = rx * 0.62;
  for (let i = 0; i < n; i++) {
    const r = n === 1 ? 0 : Math.sqrt((i + 0.5) / n);   // 1송이는 가운데
    const a = i * 2.39996 + rand() * 0.25;
    out.push({
      // 1송이는 가운데에서 살짝 좌우로 기울임 (섞기로 바뀜)
      x: NECK.x + (n === 1 ? (rand() - 0.5) * 0.7 * rx : Math.cos(a) * r * rx),
      y: cy + Math.sin(a) * r * ry - (1 - r) * 25,   // 가운데를 살짝 높게(돔 모양)
    });
  }
  return out;
}

// 이미지 한 장을 "줄기 끝 → 목표 지점" 으로 배치
// 미리보기 영역에 맞추기 위한 레이어 범위 (회전 포함)
function layerBounds(layers) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const l of layers) {
    const pts = [[l.x, l.y], [l.x + l.w, l.y], [l.x, l.y + l.h], [l.x + l.w, l.y + l.h]];
    for (let [x, y] of pts) {
      if (l.rot) {
        y += l.ty;
        const r = (l.rot * Math.PI) / 180, dx = x - l.px, dy = y - NECK.y;
        x = l.px + dx * Math.cos(r) - dy * Math.sin(r);
        y = NECK.y + dx * Math.sin(r) + dy * Math.cos(r);
      }
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
  }
  return { x0, y0, x1, y1 };
}

// px: 줄기가 묶는 높이(NECK.y)를 지나는 가로 위치 (묶음 굵기만큼 흩어짐)
function placeStem(img, scale, target, sinkJitter = 0, maxShift = Infinity, px = NECK.x) {
  const len = (img.by - img.hy) * scale;               // 줄기 끝 ~ 꽃머리 길이
  const dx = target.x - px;
  const dy = NECK.y - target.y;
  const dist = Math.hypot(dx, dy);
  const angle = (Math.atan2(dx, dy) * 180) / Math.PI;
  const shift = Math.min(dist - len + sinkJitter, maxShift);   // +면 위로 올림
  return {
    src: img.src,
    x: px - img.bx * scale,
    y: NECK.y - img.by * scale,
    w: img.w * scale,
    h: img.h * scale,
    rot: angle,
    ty: -shift,
    px,
    transform: `rotate(${angle.toFixed(2)} ${px.toFixed(1)} ${NECK.y}) translate(0 ${(-shift).toFixed(1)})`,
  };
}

export function composeBouquet(state) {
  const rand = rng(state.seed);

  // 꽃 인스턴스 펼치기 (rose:blue ×2 → 2개)
  let flowers = [];
  for (const [key, count] of Object.entries(state.flowers)) {
    const [fid, cid] = key.split(':');
    const color = findColor(flowerById[fid]?.colors || [], cid);
    if (!color) continue;
    for (let i = 0; i < count; i++) flowers.push({ ...color, fid });
  }
  let leaves = [];
  for (const [lid, count] of Object.entries(state.leaves)) {
    const leaf = leafById[lid];
    if (!leaf) continue;
    for (let i = 0; i < count; i++) leaves.push(leaf);
  }
  flowers = shuffle(flowers, rand);
  leaves = shuffle(leaves, rand);

  const total = flowers.length + leaves.length;
  const sz = pickSize(Math.max(flowers.length, 1));
  const layers = [];

  // 포장지 (없으면 꽃과 리본만: 줄기가 묶는 지점 아래로 내려오게)
  const hasWrap = !!state.wrapping;
  const wType = wrappingById[hasWrap ? state.wrapping.type : 'wrapping1'];
  const wColor = (hasWrap && findColor(wType.colors, state.wrapping.color)) || wType.colors[0];
  const wImg = wrapImage(wColor, sz.size);
  const wScale = sz.width / (wImg.box[2] - wImg.box[0]);
  const wX = NECK.x - wImg.nx * wScale;
  const wY = NECK.y - wImg.ny * wScale;
  const wRect = { x: wX, y: wY, w: wImg.w * wScale, h: wImg.h * wScale };
  if (hasWrap) layers.push({ key: 'wrap-back', src: wImg.back, ...wRect });
  // 포장지 앞면 윗선보다 아래에서 포장지 밖으로 나간 잎·줄기는 숨김 (포장지 안에 들어간 것처럼)
  const plantMask = hasWrap ? { src: wImg.back, ...wRect, cutY: wY + wImg.ftop * wScale } : null;

  // 속지 (포장지가 있을 때만)
  const lType = hasWrap && !['xs', 's'].includes(sz.size) && state.liner && linerById[sz.liner];   // XS·S 포장지는 속지 없음, 모양은 크기로 자동
  if (lType) {
    const lc = findColor(lType.colors, state.liner.color) || lType.colors[0];
    // 포장지보다 작게, 조금 높게 → 옆·아래로 삐져나오지 않게
    const lScale = (sz.width * LINER_WIDTH) / (lc.box[2] - lc.box[0]);
    layers.push({
      key: 'liner', src: lc.src,
      x: NECK.x - lc.nx * lScale, y: NECK.y - lc.ny * lScale - LINER_RAISE,
      w: lc.w * lScale, h: lc.h * lScale,
      clipBelow: NECK.y - 60,   // 묶는 지점 근처 아래는 그리지 않음 (옆으로 비치지 않게)
    });
  }

  const fScale = sz.flowerScale || FLOWER_SCALE;
  let headCy;
  // 포장지 없을 때: 줄기를 실제 묶음처럼 모으고(굵기 bw) 묶는 지점 아래로 줄기가 이어지게
  const bundle = Math.min(14 + 5 * total, 90);
  const BELOW = 55;                           // 묶는 지점 아래로 내려오는 줄기 길이(평균): 줄기 아래쪽에서 묶이게
  const rx = hasWrap ? sz.rx : sz.rx * 0.8;   // 포장지 없으면 덜 펼침
  if (hasWrap) {
    // 꽃머리 높이: 포장지 앞면 위쪽 가장자리 근처
    headCy = NECK.y - (NECK.y - wY) * 0.58;
  } else {
    const lens = flowers.map((c) => (c.images[0].by - c.images[0].hy) * fScale);
    const avg = lens.length ? lens.reduce((a, b) => a + b, 0) / lens.length : 280;
    headCy = NECK.y - (avg - BELOW) * 0.95;
  }
  const stemOpts = (target) => {
    if (hasWrap) return [Infinity, NECK.x];
    const side = Math.max(-1, Math.min(1, (target.x - NECK.x) / rx));
    const px = NECK.x + side * bundle * 0.42 + (rand() - 0.5) * bundle * 0.2;
    return [-(BELOW - 15 + rand() * 30), px];
  };

  // 잎: 바깥쪽, 꽃 뒤
  leaves.forEach((leaf, i) => {
    const img = leaf.images[Math.floor(rand() * leaf.images.length)];
    const t = leaves.length === 1 ? 0.5 : i / (leaves.length - 1);
    const side = i % 2 ? 1 : -1;
    const spread = 0.55 + t * 0.45;
    const target = {
      x: NECK.x + side * rx * spread * 1.05,
      y: headCy - 40 - rand() * 40 + spread * 30,
    };
    layers.push({ key: `leaf-${i}`, plant: true, ...placeStem(img, LEAF_SCALE, target, 30 + rand() * 30, ...stemOpts(target)) });
  });

  // 꽃: 뒤쪽(위)부터 앞쪽(아래) 순서로
  const targets = headTargets(flowers.length, rx, headCy, rand).sort((a, b) => a.y - b.y);
  flowers.forEach((color, i) => {
    const img = color.images[Math.floor(rand() * color.images.length)];
    const s = fScale * (FLOWER_SIZE[color.fid] ?? 1) * (1 + (rand() * 2 - 1) * SIZE_JITTER);
    layers.push({ key: `flower-${i}`, plant: true, ...placeStem(img, s, targets[i], rand() * 10 - (FLOWER_SINK[color.fid] ?? 0) * s, ...stemOpts(targets[i])) });
  });

  if (hasWrap) layers.push({ key: 'wrap-front', src: wImg.front, ...wRect });

  // 리본: 매듭을 묶는 지점에
  if (state.ribbon) {
    const rType = ribbonById[state.ribbon.type];
    const rc = findColor(rType.colors, state.ribbon.color) || rType.colors[0];
    const rScale = (sz.width * (RIBBON_WIDTH[state.ribbon.type] || 0.4)) / rc.w;
    layers.push({
      key: 'ribbon', src: rc.src,
      x: NECK.x - rc.kx * rScale, y: NECK.y - rc.ky * rScale,
      w: rc.w * rScale, h: rc.h * rScale,
    });
  } else if (!hasWrap && total > 1) {
    // 포장지·리본 모두 없음 → 끈으로 묶기 (빈 꽃다발·한 송이엔 표시 안 함)
    const t = TWINE[twineSize(total)];
    const k = Math.max(bundle * 1.1, 34) / t.w;   // 줄기 묶음 굵기에 맞춤 (최소 34)
    layers.push({
      key: 'twine', src: t.src,
      x: NECK.x - t.kx * k, y: NECK.y - t.ky * k,
      w: t.w * k, h: t.h * k,
    });
  }

  // 보여줄 영역: 내용에 맞추되 너무 확대되지 않게 최소 크기 유지 (가로:세로 = 5:6)
  const b = layers.length ? layerBounds(layers) : { x0: 300, y0: 500, x1: 700, y1: 1000 };
  const MIN_H = 760, PAD = 30;
  const h = Math.max(b.y1 - b.y0 + PAD * 2, (b.x1 - b.x0 + PAD * 2) * 1.2, MIN_H);
  const w = h / 1.2;
  const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
  const viewBox = `${(cx - w / 2).toFixed(0)} ${(cy - h / 2).toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}`;

  return { layers, total, viewBox, plantMask };
}
