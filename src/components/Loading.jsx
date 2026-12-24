import './Loading.css';

// 원형 스피너
export function Spinner({ size = 40, className = '' }) {
  return (
    <svg className={`spinner ${className}`} viewBox="0 0 50 50" width={size} height={size} role="presentation">
      <circle className="spinner__track" cx="25" cy="25" r="20" />
      <circle className="spinner__arc" cx="25" cy="25" r="20" />
    </svg>
  );
}

// 로딩 화면 (저장·불러오기처럼 기다려야 할 때 화면 전체를 덮음)
// 사용: {saving && <LoadingScreen message="보관함에 저장하고 있어요" />}
export default function LoadingScreen({ message = '잠시만 기다려 주세요' }) {
  return (
    <div className="loading" role="status" aria-live="polite">
      <Spinner size={44} />
      <p className="loading__text">{message}</p>
    </div>
  );
}
