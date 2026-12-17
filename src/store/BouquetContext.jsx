import { createContext, useContext, useEffect, useReducer } from 'react';

/*
  꽃다발 상태
  flowers: { "rose:blue": 2, ... }   꽃id:색id → 송이 수
  leaves:  { "ruscus": 1, ... }
  wrapping / ribbon: { type, color } | null (없음)
  liner: { color } | null (없음) — 모양은 포장지 크기로 자동, 포장지가 있을 때만 보임
  seed: 배치 시드 (섞기 버튼)
  message: 메시지 카드 { design, phrase, font, delivery, to, text, from, phraseText }
*/
export const MAX_FLOWERS = 20;
export const MAX_LEAVES = 10;

const initial = {
  flowers: {},
  leaves: {},
  wrapping: null,                              // 처음엔 포장지 없음
  liner: null,                                 // 처음엔 속지 없음
  ribbon: null,                                // 처음엔 리본 없음 (끈으로 묶임)
  seed: 1,
  message: {
    design: 'flower_rose', phrase: 'love', font: 'incheon', delivery: 'attach',
    to: '', text: '', from: '', phraseText: '',
  },
};

const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
export const flowerTotal = (s) => sum(s.flowers);
export const leafTotal = (s) => sum(s.leaves);

function setCounts(map, updates, max) {
  const next = { ...map };
  for (const [k, v] of Object.entries(updates)) {
    if (v > 0) next[k] = v; else delete next[k];
  }
  return sum(next) <= max ? next : map;
}

function reducer(state, action) {
  switch (action.type) {
    case 'setFlowers':   // updates: { "rose:blue": 2, "rose:red": 0 }
      return { ...state, flowers: setCounts(state.flowers, action.updates, MAX_FLOWERS) };
    case 'setLeaves':
      return { ...state, leaves: setCounts(state.leaves, action.updates, MAX_LEAVES) };
    case 'removeFlower': {
      const next = { ...state.flowers }; delete next[action.key];
      return { ...state, flowers: next };
    }
    case 'removeLeaf': {
      const next = { ...state.leaves }; delete next[action.id];
      return { ...state, leaves: next };
    }
    case 'clearItems':   // 모두 비우기: 꽃·잎과 함께 포장지·속지·리본도 비움
      return { ...state, flowers: {}, leaves: {}, wrapping: null, liner: null, ribbon: null };
    case 'setWrapping':
      return { ...state, wrapping: action.value };
    case 'setLiner':
      return { ...state, liner: action.value };
    case 'setRibbon':
      return { ...state, ribbon: action.value };
    case 'applyRecipe': {
      const r = action.recipe;
      return {
        ...state, flowers: { ...r.flowers }, leaves: { ...r.leaves },
        wrapping: r.wrapping, liner: r.liner ?? null, ribbon: r.ribbon, seed: r.seed ?? state.seed,
      };
    }
    case 'setMessage':   // updates: { text: '...' } 등 일부만
      return { ...state, message: { ...state.message, ...action.updates } };
    case 'shuffle':
      return { ...state, seed: Math.floor(Math.random() * 1e9) };
    case 'reset':
      return initial;
    default:
      return state;
  }
}

// 실행취소: 바뀌기 전 상태를 최근 30개까지 메모리에만 보관 (새로고침하면 기록은 사라짐)
const UNDO_LIMIT = 30;
function withHistory({ cur, past }, action) {
  if (action.type === 'undo') {
    return past.length ? { cur: past[past.length - 1], past: past.slice(0, -1) } : { cur, past };
  }
  const next = reducer(cur, action);
  if (next === cur) return { cur, past };                 // 바뀐 게 없으면 기록 안 함
  if (action.type === 'setMessage') return { cur: next, past };   // 카드 입력은 꽃다발 실행취소 대상 아님
  if (action.type === 'reset') return { cur: next, past: [] };
  return { cur: next, past: [...past, cur].slice(-UNDO_LIMIT) };
}

const KEY = 'bouquet-draft-v5';   // 기본값이 바뀌어 저장 키 변경
const Ctx = createContext(null);

export function BouquetProvider({ children }) {
  const [{ cur: state, past }, dispatch] = useReducer(withHistory, initial, (init) => {
    let cur = init;
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY));
      if (saved) cur = { ...init, ...saved, message: { ...init.message, ...saved.message } };
    } catch { /* 무시 */ }
    return { cur, past: [] };
  });
  const canUndo = past.length > 0;

  useEffect(() => {
    try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* 무시 */ }
  }, [state]);

  return <Ctx.Provider value={{ state, dispatch, canUndo }}>{children}</Ctx.Provider>;
}

export const useBouquet = () => useContext(Ctx);
