import { colorById, fontById } from '../data/cards';
import { solidBg } from '../lib/solidBg';
import './CardView.css';

/*
  메시지 카드 그림
  side: 'cover' 표지 / 'inside' 내용
  size: 'full' | 'mini' (완성 페이지에서 꽃다발에 꽂힌 작은 카드)
*/
export default function CardView({ message, side = 'inside', size = 'full', className = '' }) {
  const color = colorById[message.color] || colorById.ivory;
  const font = fontById[message.font] || fontById.body;
  const style = {
    background: solidBg(color.bg),
    color: color.ink,
    fontFamily: font.family,
    '--card-font-scale': font.scale,
  };
  return (
    <div className={`cardv cardv--${size} cardv--${side} ${className}`} style={style}>
      {side === 'cover' ? (
        <>
          <Cover id={message.cover} />
          {message.to && <p className="cardv__coverto">To. {message.to}</p>}
        </>
      ) : (
        <div className="cardv__inside">
          <p className="cardv__to">To. {message.to || '받는 분'}</p>
          <p className={`cardv__text${message.text ? '' : ' is-empty'}`}>
            {message.text || '전하고 싶은 마음을 적어 주세요'}
          </p>
          <p className="cardv__from">From. {message.from || '보내는 분'}</p>
        </div>
      )}
    </div>
  );
}

// 표지 무늬 (임시: 선 그림)
const L = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' };
function Cover({ id }) {
  if (id === 'sprig') {
    return (
      <svg className="cardv__art" viewBox="0 0 120 160" aria-hidden="true">
        <path d="M60 140 C58 110 62 80 60 46" {...L} />
        <path d="M60 104 C48 98 42 88 40 78 C50 80 58 90 60 104Z M60 88 C72 82 78 72 80 62 C70 64 62 74 60 88Z" {...L} />
        <circle cx="60" cy="38" r="9" {...L} />
        <circle cx="60" cy="38" r="3" fill="currentColor" stroke="none" />
        <path d="M51 34 Q60 22 69 34 M52 44 Q60 54 68 44" {...L} />
      </svg>
    );
  }
  if (id === 'frame') {
    return (
      <svg className="cardv__art cardv__art--fill" viewBox="0 0 120 160" preserveAspectRatio="none" aria-hidden="true">
        <rect x="8" y="8" width="104" height="144" rx="6" {...L} />
        <rect x="13" y="13" width="94" height="134" rx="4" {...L} strokeWidth="0.8" />
      </svg>
    );
  }
  if (id === 'dots') {
    const dots = [];
    for (let y = 14; y < 160; y += 22) {
      for (let x = (y / 22) % 2 ? 22 : 11; x < 120; x += 22) dots.push(<circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill="currentColor" opacity="0.35" />);
    }
    return <svg className="cardv__art cardv__art--fill" viewBox="0 0 120 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{dots}</svg>;
  }
  return null;
}
