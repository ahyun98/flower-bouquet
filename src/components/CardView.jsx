import { useLayoutEffect, useRef } from 'react';
import { designOf, fontOf, isHalfCard, phraseOf, hasHangul } from '../data/cards';
import { imgUrl } from '../lib/catalog';
import '../styles/card-fonts.css';
import './CardView.css';

/*
  메시지 카드: 글 길이에 따라 자동
  - 반장 카드 (짧은 글): 앞 표지 → 뒤집으면 뒷면에 메시지
  - 접는 카드 (긴 글): 아래에서 위로 펼침
  - side: 'cover' 닫힘(표지) / 'inside' 펼침(내용). 바뀌면 윗장이 접힌 선을 축으로 스르르 넘어감
  - size: 'full' | 'mini' (꽃다발에 꽂힌 작은 카드 = 표지만)
  - 그림은 CSS 배경 이미지로 깔아 강제 다크모드에서도 색이 뒤집히지 않게 함
*/
export default function CardView({ message, side = 'inside', size = 'full', className = '' }) {
  const d = designOf(message);
  const bg = (src) => ({ backgroundImage: `url(${imgUrl(src)})` });
  const rootRef = useRef(null);
  useFitText(rootRef, [message.text, message.font, message.to, message.from, size]);

  const phrase = phraseOf(message);
  // 표지: 그림 + (단색 표지면) 필기체 문구
  // 한글이 있으면 오춘기체, 아니면 Dancing Script. 길면 표지 폭(약 80%)에 맞게 글자 크기를 줄임
  const ko = hasHangul(phrase);
  const units = [...phrase].reduce((n, ch) => n + (/[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(ch) ? 1 : ch === ' ' ? 0.3 : 0.5), 0);
  const phraseSize = `min(calc(${ko ? 10 : 12}cqw * var(--phrase-scale)), ${(80 / Math.max(units, 1)).toFixed(2)}cqw)`;
  const cover = (cls) => (
    <div className={cls} style={bg(d.cover)}>
      {phrase && (
        <span className={`card-phrase${ko ? ' card-phrase--ko' : ''}`} style={{ color: d.gold, fontSize: phraseSize }}>{phrase}</span>
      )}
    </div>
  );

  if (size === 'mini') {
    return (
      <div className={`fold--mini ${className}`} role="img" aria-label={`메시지 카드 표지 ${d.label} ${phrase}`}>
        {cover('fold__face fold__mini')}
      </div>
    );
  }

  const font = fontOf(message);
  const text = (
    <div className="fold__text" style={{ color: d.ink, fontFamily: font.family, '--card-font-scale': font.scale }}>
      <p className="fold__to">To. {message.to || '받는 분'}</p>
      <p className={`fold__msg${message.text ? '' : ' is-empty'}`}>{message.text || '전하고 싶은 마음을 적어 주세요'}</p>
      <p className="fold__from">From. {message.from || '보내는 분'}</p>
    </div>
  );

  if (isHalfCard(message)) {
    return (
      <div ref={rootRef} className={`flip${side === 'inside' ? ' is-open' : ''} ${className}`}
        role="img" aria-label={side === 'inside' ? `메시지 카드: ${message.text || ''}` : '메시지 카드 표지'}>
        <div className="flip__body">
          {cover('flip__face flip__front')}
          <div className="flip__face flip__back" style={bg(d.inside)}>{text}</div>
        </div>
      </div>
    );
  }

  return (
    <div ref={rootRef} className={`fold${side === 'inside' ? ' is-open' : ''} ${className}`}
      role="img" aria-label={side === 'inside' ? `메시지 카드: ${message.text || ''}` : '메시지 카드 표지'}>
      <div className="fold__body">
        {/* 아랫장 안쪽: 글의 아래 절반 */}
        <div className="fold__base" style={bg(d.inside)}>{text}</div>
        {/* 윗장: 앞면 = 표지, 뒷면 = 글의 위 절반 */}
        <div className="fold__flap">
          {cover('fold__face fold__front')}
          <div className="fold__face fold__back" style={bg(d.inside)}>{text}</div>
        </div>
      </div>
    </div>
  );
}

/*
  글이 카드에 다 안 들어가면 글자 크기를 줄여 맞춤 (--fit: 1 → 최소 0.5)
  글씨체 파일이 늦게 오거나 카드 크기가 바뀌면 다시 맞춤
*/
function useFitText(ref, deps) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const fit = () => {
      const msg = root.querySelector('.fold__msg');
      if (!msg) return;
      let f = 1;
      root.style.setProperty('--fit', f);
      while (msg.scrollHeight > msg.clientHeight + 1 && f > 0.5) {
        f = Math.round((f - 0.04) * 100) / 100;
        root.style.setProperty('--fit', f);
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(root);
    document.fonts?.addEventListener?.('loadingdone', fit);
    document.fonts?.ready.then(fit);
    return () => { ro.disconnect(); document.fonts?.removeEventListener?.('loadingdone', fit); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
