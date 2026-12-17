import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import StepHeader from '../components/StepHeader';
import HelpModal from '../components/HelpModal';
import CardView from '../components/CardView';
import Chip from '../components/Chip';
import { CARD_DESIGNS, CARD_KINDS, PHRASES, PHRASE_MAX, hasHangul, designOf, FONTS, DELIVERY, MESSAGE_MAX, ensureCardFonts, fontOf, isHalfCard, HALF_MAX } from '../data/cards';
import { useBouquet, flowerTotal } from '../store/BouquetContext';
import './MessageCard.css';

const NAME_MAX = 12;

export default function MessageCard() {
  const navigate = useNavigate();
  const { state, dispatch } = useBouquet();
  const m = state.message;
  const [side, setSide] = useState('inside');   // 미리보기: 표지 / 내용
  const [help, setHelp] = useState(false);
  const [kind, setKind] = useState(() => designOf(m).kind);   // 표지 칩: 꽃 그림 / 단색
  const set = (updates) => dispatch({ type: 'setMessage', updates });

  useEffect(() => { ensureCardFonts(); }, []);

  // 메시지 칸: 내용만큼 높이가 늘어나 글자 수 표시에 가려지지 않게
  const taRef = useRef(null);
  useLayoutEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${ta.scrollHeight}px`;
  }, [m.text, m.font]);

  if (flowerTotal(state) === 0) return <Navigate to="/build" replace />;

  const hasText = m.text.trim().length > 0;   // 비워 두면 카드 없이 건넴
  const font = fontOf(m);
  // 입력칸도 고른 글씨체로 (크기는 글씨체별 보정)
  const inputFont = (px) => ({ fontFamily: font.family, fontSize: `${px * font.scale}px` });

  return (
    <div className="msg">
      <StepHeader step={1} title="카드 쓰기" onBack={() => navigate('/build')} onHelp={() => setHelp(true)} />

      <div className="msg__scroll">
        {/* 카드 미리보기 */}
        <section className="msg__preview">
          <CardView message={m} side={side} className="msg__card" />
          <div className="msg__side" role="tablist" aria-label="카드 미리보기">
            {[['cover', '표지'], ['inside', '내용']].map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={side === id}
                className={side === id ? 'is-on' : ''} onClick={() => setSide(id)}>{label}</button>
            ))}
          </div>
        </section>

        <Section title="카드 디자인">
          <div className="chips msg__kinds">
            {CARD_KINDS.map((k) => (
              <Chip key={k.id} selected={kind === k.id} onClick={() => {
                setKind(k.id);
                // 다른 종류로 바꾸면 그 종류의 첫 표지를 바로 골라 미리보기에 보여줌
                if (designOf(m).kind !== k.id) set({ design: CARD_DESIGNS.find((d) => d.kind === k.id).id });
                setSide('cover');
              }}>{k.label}</Chip>
            ))}
          </div>
          <div className="msg__options">
            {CARD_DESIGNS.filter((d) => d.kind === kind).map((d) => (
              <button key={d.id} type="button" className={`msg__opt${m.design === d.id ? ' is-on' : ''}`}
                aria-pressed={m.design === d.id} onClick={() => { set({ design: d.id }); setSide('cover'); }}>
                <CardView message={{ ...m, design: d.id }} size="mini" className="msg__optcard" />
                <span>{d.label}</span>
              </button>
            ))}
          </div>
          {kind === 'plain' && (
            <>
              <h3 className="msg__subh">문구</h3>
              <div className="chips chips--scroll msg__phrases">
                {PHRASES.map((p) => (
                  <Chip key={p.id} selected={m.phrase === p.id}
                    onClick={() => { set({ phrase: p.id }); setSide('cover'); }}>{p.label}</Chip>
                ))}
              </div>
              {m.phrase === 'custom' && (
                <label className="msg__field msg__phrasein">
                  <input value={m.phraseText} maxLength={PHRASE_MAX} placeholder="표지에 넣을 문구" aria-label="표지 문구"
                    className={hasHangul(m.phraseText) ? 'is-ko' : ''} onFocus={() => setSide('cover')}
                    onChange={(e) => set({ phraseText: e.target.value })} />
                  <em>{m.phraseText.length} / {PHRASE_MAX}</em>
                </label>
              )}
            </>
          )}
        </Section>

        <Section title="글씨체">
          <div className="msg__fonts">
            {FONTS.map((f) => (
              <button key={f.id} type="button" className={`msg__font${font.id === f.id ? ' is-on' : ''}`}
                style={{ fontFamily: f.family, fontSize: `${15 * f.scale}px` }}
                aria-pressed={font.id === f.id} onClick={() => { set({ font: f.id }); setSide('inside'); }}>
                {f.label}
              </button>
            ))}
          </div>
        </Section>

        <Section title="메시지 (선택)" note={`${HALF_MAX}자까지는 반장 카드, 넘으면 접는 카드가 돼요`}>
          <label className="msg__field">
            <span>To.</span>
            <input value={m.to} maxLength={NAME_MAX} placeholder="받는 분" style={inputFont(15)} onFocus={() => setSide('inside')}
              onChange={(e) => set({ to: e.target.value })} />
          </label>
          <div className="msg__textwrap">
            <textarea ref={taRef} value={m.text} maxLength={MESSAGE_MAX} rows={5} style={inputFont(15)} onFocus={() => setSide('inside')}
              placeholder="전하고 싶은 마음을 적어 주세요" aria-label="메시지"
              onChange={(e) => set({ text: e.target.value })} />
            <span className="msg__count">
              {m.text.length} / {MESSAGE_MAX} · {isHalfCard(m) ? '반장 카드' : '접는 카드'}
            </span>
          </div>
          <label className="msg__field">
            <span>From.</span>
            <input value={m.from} maxLength={NAME_MAX} placeholder="보내는 분" style={inputFont(15)} onFocus={() => setSide('inside')}
              onChange={(e) => set({ from: e.target.value })} />
          </label>
        </Section>

        <Section title="카드 전달 방법">
          <div className="msg__delivery">
            {DELIVERY.map((d) => (
              <button key={d.id} type="button" className={`msg__deliv${m.delivery === d.id ? ' is-on' : ''}`}
                aria-pressed={m.delivery === d.id} onClick={() => set({ delivery: d.id })}>
                <strong>{d.label}</strong>
                <span>{d.desc}</span>
              </button>
            ))}
          </div>
        </Section>
      </div>

      <footer className="msg__footer">
        {hasText ? (
          <>
            <p className="msg__hint">카드가 준비됐어요</p>
            <button type="button" className="builder__next" onClick={() => navigate('/complete')}>다음</button>
          </>
        ) : (
          // 메시지가 비어 있으면 다음 버튼 대신 건너뛰기를 가득 채워 보여줌
          <button type="button" className="msg__skip" onClick={() => navigate('/complete')}>
            카드 없이 건너뛰기
          </button>
        )}
      </footer>

      <HelpModal open={help} onClose={() => setHelp(false)} />
    </div>
  );
}

function Section({ title, note, children }) {
  return (
    <section className="msg__section">
      <h2 className="msg__h">{title}</h2>
      {note && <p className="msg__note">{note}</p>}
      {children}
    </section>
  );
}
