import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './HelpModal.css';

// 오리진 어웨어니스: 마지막으로 누른 버튼 위치에서 카드가 펼쳐지고, 닫을 때 그 버튼으로 접혀 들어감
let lastPress = null;
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest?.('button');
    if (btn) lastPress = btn;
  }, true);
}
const EASE_OPEN = 'cubic-bezier(0.32, 0.72, 0, 1)';
const EASE_CLOSE = 'cubic-bezier(0.4, 0, 0.6, 1)';
const OPEN_MS = 480;
const CLOSE_MS = 280;
const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const STEPS = ['꽃과 포장지 고르기', '카드 쓰기', '링크로 건네기'];

// 서비스 소개·사용 방법 모달 (온보딩·꽃다발 만들기 공용)
export default function HelpModal({ open, onClose }) {
  const closeRef = useRef(null);
  const rootRef = useRef(null);
  const cardRef = useRef(null);
  const origin = useRef(null);   // 펼쳐진 버튼
  const [shown, setShown] = useState(open);

  // 카드 크기 → 버튼 크기로 줄인 모습 (버튼 위치 기준)
  const collapsed = () => {
    const card = cardRef.current; const btn = origin.current;
    if (!card || !btn || !btn.isConnected) return { origin: '50% 50%', transform: 'scale(0.6)' };
    const c = card.getBoundingClientRect(); const b = btn.getBoundingClientRect();
    const ox = b.left + b.width / 2 - c.left; const oy = b.top + b.height / 2 - c.top;
    const sc = Math.max(0.04, Math.min(b.width / c.width, b.height / c.height));
    return { origin: `${ox}px ${oy}px`, transform: `scale(${sc})` };
  };
  const apply = (state, ms, ease) => {
    const card = cardRef.current; const root = rootRef.current;
    if (!card || !root) return;
    if (reducedMotion()) ms = 0;
    const tr = ms ? `${ms}ms ${ease}` : 'none';
    // 투명도는 짧게: 열 때는 바로 보이고, 닫을 때는 버튼에 거의 들어갔을 때 사라짐
    const op = state === 'open' ? `opacity 160ms ease` : `opacity ${Math.round(ms * 0.5)}ms ease ${Math.round(ms * 0.5)}ms`;
    card.style.transition = ms ? `transform ${tr}, border-radius ${tr}, ${op}` : 'none';
    root.style.transition = ms ? `background-color ${tr}` : 'none';
    if (state === 'open') {
      card.style.transform = 'none'; card.style.opacity = '1'; card.style.borderRadius = '';
      root.style.backgroundColor = '';
    } else {
      const k = collapsed();
      card.style.transformOrigin = k.origin; card.style.transform = k.transform;
      card.style.opacity = '0'; card.style.borderRadius = '120px';
      root.style.backgroundColor = 'transparent';
    }
  };

  useEffect(() => { if (open) { origin.current = lastPress; setShown(true); } }, [open]);
  useLayoutEffect(() => {
    if (!shown) return undefined;
    if (open) {
      apply('closed', 0);
      cardRef.current?.getBoundingClientRect();   // 버튼 크기 모습을 먼저 그림
      apply('open', OPEN_MS, EASE_OPEN);
      return undefined;
    }
    apply('closed', CLOSE_MS, EASE_CLOSE);
    const t = setTimeout(() => setShown(false), reducedMotion() ? 0 : CLOSE_MS);
    return () => clearTimeout(t);
  }, [shown, open]);   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!shown) return null;

  return (
    <div ref={rootRef} className="help-modal" style={open ? undefined : { pointerEvents: 'none' }}
      onClick={(e) => { e.stopPropagation(); onClose(); }}>
      <div
        ref={cardRef}
        className="help-modal__card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="help-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="help-modal__head">
          <h2 id="help-title" className="help-modal__title">꽃을 건네다</h2>
          <button ref={closeRef} type="button" className="help-modal__close" onClick={onClose} aria-label="닫기">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <p className="help-modal__text">
          '꽃을 건네다'는 전하고 싶은 마음은 있지만<br />꽃다발을 직접 주기 어려운 분들을 위해 만들었습니다.
        </p>
        <ul className="help-modal__who">
          <li>반려동물 때문에 꽃을 두기 어려운 분</li>
          <li>꽃값이 부담되어 마음을 미뤄 둔 분</li>
          <li>멀리 있어 직접 만나기 어려운 분</li>
        </ul>
        <p className="help-modal__text">'꽃을 건네다'를 통해서 따듯한 마음을 전달하길 바라요.</p>

        <hr className="help-modal__divider" />

        <h3 className="help-modal__sub">꽃을 건네는 방법</h3>
        <ol className="help-modal__steps">
          {STEPS.map((s, i) => (
            <li key={s}><span className="help-modal__num">{i + 1}</span>{s}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}
