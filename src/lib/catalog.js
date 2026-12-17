import { FLOWERS, LEAVES, WRAPPINGS, LINERS, RIBBONS } from '../data/flowers';

export const flowerById = Object.fromEntries(FLOWERS.map((f) => [f.id, f]));
export const leafById = Object.fromEntries(LEAVES.map((l) => [l.id, l]));
export const wrappingById = Object.fromEntries(WRAPPINGS.map((w) => [w.id, w]));
export const linerById = Object.fromEntries(LINERS.map((l) => [l.id, l]));
export const ribbonById = Object.fromEntries(RIBBONS.map((r) => [r.id, r]));

// ?v=배포 번호: 배포마다 바뀌어 캐시된 예전 이미지를 쓰지 않음
export const imgUrl = (src) => `${import.meta.env.BASE_URL}images/${src}?v=${__ASSET_V__}`;

// 꽃말 첫 구절 ("기적, 이루어질 수…" → "기적")
export const shortMeaning = (m) => (m || '').split(/[,.]/)[0].trim();

// 꽃별 대표 색 (카드 그림·꽃말 순서). 없으면 첫 번째 색
const REP_COLOR = {
  rose: 'red', lisianthus: 'pink', tulip: 'pink', ranunculus: 'white',
  carnation: 'red', babysbreath: 'white', gerbera: 'white', sweetpea: 'purple',
};
export const repColor = (f) => f.colors.find((c) => c.id === REP_COLOR[f.id]) || f.colors[0];

// 카드용 대표 꽃말 (꽃말이 많은 꽃만 직접 지정)
const CARD_MEANING = {
  rose: '사랑, 기적, 새로운 시작, 완벽한 성취',
  tulip: '새로운 시작, 사랑의 고백, 수줍음',
  ranunculus: '매력, 밝은 에너지',
};

// 카드용: 지정값이 없으면 모든 색의 꽃말(첫 구절)을 대표 색부터, 중복 없이
export const allMeanings = (f) => {
  if (CARD_MEANING[f.id]) return CARD_MEANING[f.id];
  const rep = repColor(f);
  const list = [rep, ...f.colors.filter((c) => c !== rep)].map((c) => shortMeaning(c.meaning)).filter(Boolean);
  return [...new Set(list)].join(', ');
};

// 필터 색 그룹 (디자인 순서)
export const COLOR_GROUPS = [
  { id: 'red', label: '빨강', swatch: '#D23B35' },
  { id: 'pink', label: '분홍', swatch: '#F2A3B5' },
  { id: 'orange', label: '주황', swatch: '#EE9545' },
  { id: 'yellow', label: '노랑', swatch: '#F2CF55' },
  { id: 'white', label: '흰색', swatch: '#FFFFFF' },
  { id: 'purple', label: '보라', swatch: '#9B7FCB' },
  { id: 'blue', label: '파랑', swatch: '#6C9BD8' },
  { id: 'green', label: '초록', swatch: '#7FA56B' },
];

// 포장지·리본 색 (카드·필터 표시용)
export const MAT_SWATCH = {
  black: '#3A3A3A', blue: '#8FB3DE', pink: '#F2B8C6', white: '#FFFFFF', yellow: '#F5DC7A',
  burgundy: '#7D2335', green: '#6E9A5E', lightgreen: '#B9D89A', lilac: '#C9B6E4', purple: '#9B7FCB',
  red: '#D23B35', skyblue: '#A9D2EF', navy: '#2D3E66', beige: '#E8D9BC',
};

export const findColor = (list, id) => list.find((c) => c.id === id);

// 색 점 표시용
export const SWATCH = {
  red: '#D23B35', pink: '#F2A3B5', magenta: '#D2577F', orange: '#EE9545', peach: '#F5BB9A',
  yellow: '#F2CF55', white: '#FFFFFF', ivory: '#F5EDD8', purple: '#9B7FCB', blue: '#5B8BD6',
  skyblue: '#8EC1E8', green: '#A8C97A',
};

// "기본 흰색 포장지 · 얇은 리본 분홍"
export function materialSummary(state) {
  if (!state.wrapping && !state.ribbon) return '포장지·리본 없음';
  let ribbon = '리본 없음';
  if (state.ribbon) {
    const r = ribbonById[state.ribbon.type];
    ribbon = `${r.name} ${findColor(r.colors, state.ribbon.color)?.label ?? ''}`;
  }
  if (!state.wrapping) return `포장지 없음 · ${ribbon}`;
  const w = wrappingById[state.wrapping.type];
  const wc = findColor(w.colors, state.wrapping.color);
  let liner = '속지 없음';
  if (state.liner) {
    liner = `${findColor(linerById.single.colors, state.liner.color)?.label ?? ''} 속지`;
  }
  return `${w.name} ${wc?.label ?? ''} 포장지 · ${liner} · ${ribbon}`;
}
