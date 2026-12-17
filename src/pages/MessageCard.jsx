import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import StepHeader from '../components/StepHeader';
import HelpModal from '../components/HelpModal';
import CardView from '../components/CardView';
import { CARD_COLORS, COVERS, FONTS, DELIVERY, MESSAGE_MAX, ensureCardFonts, fontById } from '../data/cards';
import { solidBg } from '../lib/solidBg';
import { useBouquet, flowerTotal } from '../store/BouquetContext';
import './MessageCard.css';

const NAME_MAX = 12;

export default function MessageCard() {
  const navigate = useNavigate();
  const { state, dispatch } = useBouquet();
  const m = state.message;
  const [side, setSide] = useState('inside');   // 미리보기: 표지 / 내용
  const [help, setHelp] = useState(false);
  const set = (updates) => dispatch({ type: 'setMessage', updates });

  useEffect(() => { ensureCardFonts(); }, []);

  if (flowerTotal(state) === 0) return <Navigate to="/build" replace />;

  const hasText = m.text.trim().length > 0;   // 비워 두면 카드 없이 건넴
  const font = fontById[m.font] || fontById.body;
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

        <Section title="카드 색">
          <div className="msg__swatches">
            {CARD_COLORS.map((c) => (
              <button key={c.id} type="button" className={`msg__swatch${m.color === c.id ? ' is-on' : ''}`}
                style={{ background: solidBg(c.bg) }} aria-label={c.label} aria-pressed={m.color === c.id}
                onClick={() => set({ color: c.id })} />
            ))}
          </div>
        </Section>

        <Section title="표지">
          <div className="msg__options msg__options--cover">
            {COVERS.map((c) => (
              <button key={c.id} type="button" className={`msg__opt${m.cover === c.id ? ' is-on' : ''}`}
                aria-pressed={m.cover === c.id} onClick={() => { set({ cover: c.id }); setSide('cover'); }}>
                <CardView message={{ ...m, cover: c.id, to: '' }} side="cover" size="mini" className="msg__optcard" />
                <span>{c.label}</span>
              </button>
            ))}
          </div>
        </Section>

        <Section title="글씨체">
          <div className="msg__fonts">
            {FONTS.map((f) => (
              <button key={f.id} type="button" className={`msg__font${m.font === f.id ? ' is-on' : ''}`}
                style={{ fontFamily: f.family, fontSize: `${15 * f.scale}px` }}
                aria-pressed={m.font === f.id} onClick={() => { set({ font: f.id }); setSide('inside'); }}>
                {f.label}
              </button>
            ))}
          </div>
        </Section>

        <Section title="메시지 (선택)">
          <label className="msg__field">
            <span>To.</span>
            <input value={m.to} maxLength={NAME_MAX} placeholder="받는 분" style={inputFont(15)} onFocus={() => setSide('inside')}
              onChange={(e) => set({ to: e.target.value })} />
          </label>
          <div className="msg__textwrap">
            <textarea value={m.text} maxLength={MESSAGE_MAX} rows={5} style={inputFont(15)} onFocus={() => setSide('inside')}
              placeholder="전하고 싶은 마음을 적어 주세요" aria-label="메시지"
              onChange={(e) => set({ text: e.target.value })} />
            <span className="msg__count">{m.text.length} / {MESSAGE_MAX}</span>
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

function Section({ title, children }) {
  return (
    <section className="msg__section">
      <h2 className="msg__h">{title}</h2>
      {children}
    </section>
  );
}
