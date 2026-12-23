/*
  내 꽃함 기록 (서버 붙기 전 임시: 이 기기 localStorage에만 저장)
  - sent: 링크로 건넨 꽃다발 / received: 받은 링크로 연 꽃다발
  - 항목 { id: 공유 코드, at: 시각(ms), to, from }
*/
import { encodeBouquet } from './shareLink';

const KEY = 'flower-history-v1';
const MAX = 60;

export function getHistory() {
  try {
    const h = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { sent: h.sent || [], received: h.received || [] };
  } catch {
    return { sent: [], received: [] };
  }
}

function add(kind, item) {
  const h = getHistory();
  const list = [item, ...h[kind].filter((x) => x.id !== item.id)].slice(0, MAX);   // 같은 꽃다발은 맨 앞으로
  try { localStorage.setItem(KEY, JSON.stringify({ ...h, [kind]: list })); } catch { /* 저장 공간 없음: 무시 */ }
}

export function addSent(state) {
  const m = state.message || {};
  const card = !!m.text?.trim();
  add('sent', { id: encodeBouquet(state), at: Date.now(), to: card ? m.to : '', from: card ? m.from : '' });
}

export function addReceived(id, data) {
  if (getHistory().sent.some((x) => x.id === id)) return;   // 내가 보낸 링크를 직접 열어본 경우는 받은 꽃에 넣지 않음
  const m = data.message || {};
  add('received', { id, at: Date.now(), to: m.to || '', from: m.from || '' });
}
