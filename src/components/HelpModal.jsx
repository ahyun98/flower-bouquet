import { useEffect, useRef } from 'react';
import './HelpModal.css';

// TODO(확인 필요): 대상·사용방법 문구는 임시 초안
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
        <button ref={closeRef} type="button" className="help-modal__close" onClick={onClose} aria-label="닫기">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>

        <h2 id="help-title" className="help-modal__title">꽃을 건네다</h2>

        <section className="help-modal__section">
          <h3>이런 분께</h3>
          <p>생일, 기념일, 고마운 날에<br />시들지 않는 꽃으로 마음을 전하고 싶은 누구나</p>
        </section>

        <section className="help-modal__section">
          <h3>사용 방법</h3>
          <ol>
            <li>원하는 테마를 고르고</li>
            <li>꽃을 골라 꽃다발을 만들고</li>
            <li>메시지 카드를 적은 뒤</li>
            <li>완성된 꽃다발을 링크로 건네요</li>
          </ol>
        </section>
      </div>
    </div>
  );
}
