import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import doorOpen from '../assets/onboarding/door-open.webp';
import HelpModal from '../components/HelpModal';
import './Onboarding.css';

// 타이밍 (ms)
const T = {
  start: 400,    // 진입 → 오버레이/타이틀 페이드인 시작
  fade: 800,     // 페이드 인/아웃 시간 (CSS --fade 와 동일)
  hold: 3000,    // 페이드인 완료 후 자동 진행까지
};

export default function Onboarding() {
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);   // 오버레이·타이틀 표시
  const [leaving, setLeaving] = useState(false);   // 페이드아웃 중
  const [helpOpen, setHelpOpen] = useState(false);

  // 페이드인
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), T.start);
    return () => clearTimeout(t);
  }, []);

  // 자동 진행: 도움말이 열려 있으면 멈춤, 닫으면 다시 3초
  useEffect(() => {
    if (!visible || leaving || helpOpen) return;
    const t = setTimeout(() => setLeaving(true), T.fade + T.hold);
    return () => clearTimeout(t);
  }, [visible, leaving, helpOpen]);

  // 페이드아웃 후 이동
  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(() => navigate('/build'), T.fade);
    return () => clearTimeout(t);
  }, [leaving, navigate]);

  const handleTap = () => {
    if (helpOpen || leaving) return;
    setLeaving(true);
  };

  const stateClass = leaving ? 'is-leaving' : visible ? 'is-visible' : '';

  return (
    <div className={`onboarding ${stateClass}`} onClick={handleTap}>
      <img className="onboarding__bg" src={doorOpen} alt="" />

      <div className="onboarding__overlay" aria-hidden="true" />

      <div className="onboarding__titles">
        <h1 className="title onboarding__title">꽃을 건네다</h1>
        <p className="onboarding__subtitle">시들지 않는 꽃으로<br />마음을 전해요</p>
      </div>

      <button
        type="button"
        className="onboarding__help"
        aria-label="도움말"
        onClick={(e) => { e.stopPropagation(); setHelpOpen(true); }}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M9.4 9.3a2.7 2.7 0 1 1 3.8 2.5c-.8.4-1.2.9-1.2 1.7v.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="12" cy="17" r="1" fill="currentColor" />
        </svg>
      </button>

      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
