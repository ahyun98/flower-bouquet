import { IconBack, IconHelp } from './Icons';
import './StepHeader.css';

const STEP_NAMES = ['꽃과 포장지 고르기', '카드 쓰기', '링크로 건네기'];

// 단계 페이지 공통 헤더: 뒤로 · 제목 · 도움말 + 3칸 진행 바
// step: 0 꽃다발 만들기 / 1 카드 쓰기 / 2 완성
export default function StepHeader({ step, title, onBack, onHelp }) {
  return (
    <header className="builder__header">
      <button type="button" className="icon-btn" onClick={onBack} aria-label="뒤로">
        <IconBack />
      </button>
      <h1 className="builder__title">{title}</h1>
      {onHelp ? (
        <button type="button" className="icon-btn builder__help" onClick={onHelp} aria-label="도움말">
          <IconHelp />
        </button>
      ) : <span className="icon-btn" aria-hidden="true" />}
      <ol className="builder__progress" aria-label={`${step + 1} / 3 단계: ${STEP_NAMES[step]}`}>
        {[0, 1, 2].map((i) => <li key={i} className={i <= step ? 'is-on' : ''} />)}
      </ol>
    </header>
  );
}
