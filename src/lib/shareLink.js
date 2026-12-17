/*
  공유 링크: 서버 없이 꽃다발·카드 내용을 주소 안에 담음 (/b/<코드>)
  - 코드 = 짧은 키로 줄인 JSON → UTF-8 → base64url
  - 링크를 가진 사람은 누구나 내용을 볼 수 있음 (로그인·서버 저장 전 임시 방식)
*/
const V = 4;   // 3: 표지(design)+문구(phrase) · 4: + 직접 입력 문구(phraseText)

export function encodeBouquet(state) {
  const m = state.message || {};
  const hasCard = !!(m.text && m.text.trim());
  const data = {
    v: V,
    f: state.flowers, l: state.leaves,
    w: state.wrapping, n: state.liner, r: state.ribbon, s: state.seed,
    c: hasCard ? [m.design, m.phrase, m.font, m.delivery, m.to, m.text, m.from, m.phraseText || ''] : null,
  };
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeBouquet(code) {
  try {
    const b64 = code.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    const d = JSON.parse(new TextDecoder().decode(bytes));
    if ((d.v !== V && d.v !== 3) || !d.f) return null;   // 예전(3) 링크도 열림
    const [design, phrase, font, delivery, to, text, from, phraseText = ''] = d.c || [];
    return {
      flowers: d.f, leaves: d.l || {},
      wrapping: d.w ?? null, liner: d.n ?? null, ribbon: d.r ?? null, seed: d.s ?? 1,
      message: d.c ? { design, phrase, font, delivery, to, text, from, phraseText } : null,
    };
  } catch {
    return null;
  }
}

export function shareUrl(state) {
  return `${window.location.origin}${import.meta.env.BASE_URL}b/${encodeBouquet(state)}`;
}

// 휴대폰 공유창 → 안 되면 클립보드 복사. 결과: 'shared' | 'copied' | 'cancelled' | 'failed'
export async function shareBouquet(state) {
  const url = shareUrl(state);
  const to = state.message?.text?.trim() ? state.message.to : '';
  const payload = { title: '꽃을 건네다', text: to ? `${to}에게 꽃다발이 도착했어요` : '꽃다발이 도착했어요', url };
  if (navigator.share) {
    try { await navigator.share(payload); return 'shared'; } catch (e) {
      if (e?.name === 'AbortError') return 'cancelled';
    }
  }
  try { await navigator.clipboard.writeText(url); return 'copied'; } catch { return 'failed'; }
}
