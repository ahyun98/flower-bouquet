import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconBack, IconHelp, IconUser } from './Icons';
import './StepHeader.css';

const STEP_NAMES = ['꽃과 포장지 고르기', '카드 쓰기', '링크로 건네기'];
let lastStep = null;   // 직전 페이지의 단계: 다음 단계로 가면 새 칸이 왼쪽부터 채워지고, 뒤로 가면 오른쪽부터 비워짐

// 단계 페이지 공통 헤더: 뒤로 · 제목 · 도움말 · 내 꽃함 + 3칸 진행 바
// step: 0 꽃다발 만들기 / 1 카드 쓰기 / 2 완성
export default function StepHeader({ step, title, onBack, onHelp }) {
  const navigate = useNavigate();
  const [shown, setShown] = useState(lastStep ?? step);   // 처음엔 직전 단계로 그렸다가
  useEffect(() => {
    lastStep = step;
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setShown(step)));   // 다음 프레임에 지금 단계로 → 채워지는 전환
    return () => cancelAnimationFrame(raf);
  }, [step]);
  return (
    <header className="builder__header">
      <div className="builder__side">
        <button type="button" className="icon-btn" onClick={onBack} aria-label="뒤로">
          <IconBack />
        </button>
      </div>
      <h1 className="builder__title">{title}</h1>
      <div className="builder__side builder__side--right">
        {onHelp && (
          <button type="button" className="icon-btn builder__help" onClick={onHelp} aria-label="도움말">
            <IconHelp />
          </button>
        )}
        <button type="button" className="icon-btn builder__my" onClick={() => navigate('/my')} aria-label="내 꽃함">
          <IconUser />
        </button>
      </div>
      <ol className="builder__progress" aria-label={`${step + 1} / 3 단계: ${STEP_NAMES[step]}`}>
        {[0, 1, 2].map((i) => <li key={i} className={i <= shown ? 'is-on' : ''}><i /></li>)}
      </ol>
    </header>
  );
}
