import { FLOWERS, LEAVES, WRAPPINGS, LINERS, RIBBONS } from '../data/flowers';

export const flowerById = Object.fromEntries(FLOWERS.map((f) => [f.id, f]));
export const leafById = Object.fromEntries(LEAVES.map((l) => [l.id, l]));
export const wrappingById = Object.fromEntries(WRAPPINGS.map((w) => [w.id, w]));
export const linerById = Object.fromEntries(LINERS.map((l) => [l.id, l]));
export const ribbonById = Object.fromEntries(RIBBONS.map((r) => [r.id, r]));

export const imgUrl = (src) => `${import.meta.env.BASE_URL}images/${src}`;

// 꽃말 첫 구절 ("기적, 이루어질 수…" → "기적")
export const shortMeaning = (m) => (m || '').split(/[,.]/)[0].trim();

export const findColor = (list, id) => list.find((c) => c.id === id);

// 색 점 표시용
export const SWATCH = {
  red: '#D23B35', pink: '#F2A3B5', magenta: '#D2577F', orange: '#EE9545', peach: '#F5BB9A',
  yellow: '#F2CF55', white: '#FFFFFF', ivory: '#F5EDD8', purple: '#9B7FCB', blue: '#5B8BD6',
  skyblue: '#8EC1E8', green: '#A8C97A',
};

// "기본 흰색 포장지 · 얇은 리본 분홍"
export function materialSummary(state) {
  const w = wrappingById[state.wrapping.type];
  const wc = findColor(w.colors, state.wrapping.color);
  const r = ribbonById[state.ribbon.type];
  const rc = findColor(r.colors, state.ribbon.color);
  return `${w.name} ${wc?.label ?? ''} 포장지 · ${r.name} ${rc?.label ?? ''}`;
}
