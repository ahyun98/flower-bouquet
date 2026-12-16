import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import doorClosed from '../assets/onboarding/door-closed.webp';
import doorOpen from '../assets/onboarding/door-open.webp';
import './Onboarding.css';

// 타이밍 (ms)
const T = {
  start: 1000,   // 시작 → 오버레이 등장
  fade: 800,     // 페이드 인/아웃 시간 (CSS --fade 와 동일)
  hold: 2500,    // 타이틀 유지
  open: 1400,    // 문 열림 → 페이지 이동
};

// 아무 곳이나 탭하면 바로 테마로 이동 (검토 중인 기능, true로 켜기)
const SKIP_ON_ANY_TAP = false;

// phase: closed → intro → outro → prompt → opening
export default function Onboarding() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState('closed');

  // 열린 문 이미지 미리 불러오기
  useEffect(() => {
    const img = new Image();
    img.src = doorOpen;
  }, []);

  // 자동 진행
  useEffect(() => {
    const t1 = T.start;
    const t2 = t1 + T.fade + T.hold;
    const t3 = t2 + T.fade;
    const timers = [
      setTimeout(() => setPhase('intro'), t1),
      setTimeout(() => setPhase('outro'), t2),
      setTimeout(() => setPhase('prompt'), t3),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  // 문 열림 후 이동
  useEffect(() => {
    if (phase !== 'opening') return;
    const t = setTimeout(() => navigate('/theme'), T.open);
    return () => clearTimeout(t);
  }, [phase, navigate]);

  const openDoor = () => {
    if (phase === 'prompt') setPhase('opening');
  };

  const handleSkip = () => {
    if (SKIP_ON_ANY_TAP && phase !== 'opening') navigate('/theme');
  };

  return (
    <div className={`onboarding is-${phase}`} onClick={handleSkip}>
      {/* 사진 영역: 원본 비율 유지하며 프레임을 꽉 채움 */}
      <div className="onboarding__scene">
        <img className="onboarding__img" src={doorClosed} alt="" />
        <img className="onboarding__img onboarding__img--open" src={doorOpen} alt="" />

        <span className="onboarding__glow" aria-hidden="true" />

        <button
          type="button"
          className="onboarding__door"
          onClick={(e) => { e.stopPropagation(); openDoor(); handleSkip(); }}
          disabled={phase !== 'prompt' && !SKIP_ON_ANY_TAP}
          aria-label="문을 열고 들어가기"
        />
      </div>

      <div className="onboarding__overlay" aria-hidden="true" />

      <div className="onboarding__titles">
        <h1 className="onboarding__title">꽃을 건네다</h1>
        <p className="onboarding__subtitle">시들지 않는 꽃으로<br />마음을 전해요</p>
      </div>

      <p className="onboarding__guide">문을 열어보세요</p>

      <div className="onboarding__fade" aria-hidden="true" />
    </div>
  );
}
