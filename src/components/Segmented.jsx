import './Segmented.css';

/*
  세그먼트 컨트롤: 선택 표시(알약)가 옆 칸으로 미끄러져 감
  options: [[id, label]]   label에 개수 등 요소를 넣어도 됨
*/
export default function Segmented({ options, value, onChange, label, className = '' }) {
  const i = Math.max(0, options.findIndex(([id]) => id === value));
  return (
    <div className={`seg ${className}`} role="tablist" aria-label={label}
      style={{ '--seg-n': options.length, '--seg-i': i }}>
      <span className="seg__pill" aria-hidden="true" />
      {options.map(([id, text]) => (
        <button key={id} type="button" role="tab" aria-selected={value === id}
          className={value === id ? 'is-on' : ''} onClick={() => onChange(id)}>{text}</button>
      ))}
    </div>
  );
}
