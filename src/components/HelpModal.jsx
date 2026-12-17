import { useEffect, useRef } from 'react';
import './HelpModal.css';

const STEPS = ['꽃과 포장지 고르기', '카드 쓰기', '링크로 건네기'];

// 서비스 소개·사용 방법 모달 (온보딩·꽃다발 만들기 공용)
export default function HelpModal({ open, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="help-modal" onClick={(e) => { e.stopPropagation(); onClose(); }}>
      <div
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
