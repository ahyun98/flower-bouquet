import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BouquetPreview from '../components/BouquetPreview';
import PickSheet from '../components/PickSheet';
import { IconBack, IconSearch, IconFilter, IconShuffle, IconSparkle, IconChevronUp } from '../components/Icons';
import { FLOWERS, LEAVES } from '../data/flowers';
import { imgUrl, shortMeaning, SWATCH, materialSummary } from '../lib/catalog';
import { useBouquet, flowerTotal, leafTotal, MAX_FLOWERS, MAX_LEAVES } from '../store/BouquetContext';
import './BouquetBuilder.css';

const TABS = [
  { id: 'flower', label: '꽃' },
  { id: 'leaf', label: '잎' },
  { id: 'wrap', label: '포장지·리본' },
];

// 검색: 이름 또는 꽃말
const matches = (q, ...texts) => !q || texts.some((t) => t && t.includes(q));

export default function BouquetBuilder() {
  const navigate = useNavigate();
  const { state, dispatch } = useBouquet();
  const [tab, setTab] = useState('flower');
  const [query, setQuery] = useState('');
  const [picking, setPicking] = useState(null);   // { kind: 'flower'|'leaf', id }

  const fTotal = flowerTotal(state);
  const lTotal = leafTotal(state);
  const q = query.trim();

  const flowerCards = useMemo(
    () => FLOWERS.filter((f) => matches(q, f.name, ...f.colors.map((c) => c.meaning))),
    [q],
  );
  const leafCards = useMemo(() => LEAVES.filter((l) => matches(q, l.name)), [q]);

  const countOfFlower = (fid) =>
    Object.entries(state.flowers).reduce((a, [k, v]) => (k.startsWith(fid + ':') ? a + v : a), 0);

  // ── 시트 ──
  let sheet = null;
  if (picking?.kind === 'flower') {
    const f = FLOWERS.find((x) => x.id === picking.id);
    const keys = f.colors.map((c) => `${f.id}:${c.id}`);
    const initial = Object.fromEntries(keys.map((k) => [k, state.flowers[k] || 0]));
    const mine = Object.values(initial).reduce((a, b) => a + b, 0);
    sheet = {
      title: f.name,
      subtitle: f.colors.length > 1 ? '색을 골라 담아 주세요' : '수량을 골라 담아 주세요',
      unit: '송이',
      rows: f.colors.map((c) => ({ key: `${f.id}:${c.id}`, img: c.images[0].src, title: c.label, sub: c.meaning })),
      initial,
      room: MAX_FLOWERS - (fTotal - mine),
      onSubmit: (draft) => dispatch({ type: 'setFlowers', updates: draft }),
    };
  } else if (picking?.kind === 'leaf') {
    const l = LEAVES.find((x) => x.id === picking.id);
    const initial = { [l.id]: state.leaves[l.id] || 0 };
    sheet = {
      title: l.name,
      subtitle: '수량을 골라 담아 주세요',
      unit: '줄기',
      rows: [{ key: l.id, img: l.images[0].src, title: l.name }],
      initial,
      room: MAX_LEAVES - (lTotal - initial[l.id]),
      onSubmit: (draft) => dispatch({ type: 'setLeaves', updates: draft }),
    };
  }

  return (
    <div className="builder">
      <header className="builder__header">
        <button type="button" className="icon-btn" onClick={() => navigate('/')} aria-label="뒤로">
          <IconBack />
        </button>
        <h1 className="builder__title">꽃다발 만들기</h1>
        <span className="icon-btn" aria-hidden="true" />
      </header>

      <section className="builder__preview">
        <BouquetPreview state={state} className="builder__svg" />
        {fTotal === 0 && <p className="builder__empty">아래에서 꽃을 골라 담아 보세요</p>}
        {/* TODO: 추천 꽃다발 시트 (다음 단계) */}
        <button type="button" className="builder__recommend">
          <IconSparkle /> 추천 받기
        </button>
        <button
          type="button"
          className="builder__shuffle"
          onClick={() => dispatch({ type: 'shuffle' })}
          disabled={fTotal + lTotal < 2}
          aria-label="배치 섞기"
        >
          <IconShuffle />
        </button>
      </section>

      <nav className="builder__tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`builder__tab ${tab === t.id ? 'is-active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <div className="builder__panel">
        {tab !== 'wrap' && (
          <div className="builder__tools">
            <label className="search">
              <IconSearch />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tab === 'flower' ? '꽃 이름이나 꽃말 검색' : '잎 이름 검색'}
                aria-label="검색"
              />
            </label>
            {tab === 'flower' && (
              /* TODO: 필터 시트 (다음 단계) */
              <button type="button" className="filter-btn">
                <IconFilter /> 테마·색 필터
              </button>
            )}
          </div>
        )}

        {tab === 'flower' && (
          <>
            <p className="builder__count">꽃 {flowerCards.length}종</p>
            <ul className="cards">
              {flowerCards.map((f) => {
                const n = countOfFlower(f.id);
                return (
                  <li key={f.id}>
                    <button
                      type="button"
                      className={`card ${n ? 'is-picked' : ''}`}
                      onClick={() => setPicking({ kind: 'flower', id: f.id })}
                    >
                      {n > 0 && <span className="card__badge">{n}</span>}
                      <img className="card__img" src={imgUrl(f.colors[0].images[0].src)} alt="" loading="lazy" />
                      <span className="card__dots" aria-hidden="true">
                        {f.colors.map((c) => (
                          <i key={c.id} style={{ background: SWATCH[c.id] }} />
                        ))}
                      </span>
                      <strong className="card__name">{f.name}</strong>
                      <span className="card__sub">{shortMeaning(f.colors[0].meaning) || ' '}</span>
                    </button>
                  </li>
                );
              })}
              {flowerCards.length === 0 && <li className="cards__none">검색 결과가 없어요</li>}
            </ul>
          </>
        )}

        {tab === 'leaf' && (
          <>
            <p className="builder__count">잎 {leafCards.length}종</p>
            <ul className="cards">
              {leafCards.map((l) => {
                const n = state.leaves[l.id] || 0;
                return (
                  <li key={l.id}>
                    <button
                      type="button"
                      className={`card ${n ? 'is-picked' : ''}`}
                      onClick={() => setPicking({ kind: 'leaf', id: l.id })}
                    >
                      {n > 0 && <span className="card__badge">{n}</span>}
                      <img className="card__img" src={imgUrl(l.images[0].src)} alt="" loading="lazy" />
                      <strong className="card__name">{l.name}</strong>
                    </button>
                  </li>
                );
              })}
              {leafCards.length === 0 && <li className="cards__none">검색 결과가 없어요</li>}
            </ul>
          </>
        )}

        {tab === 'wrap' && <p className="builder__todo">포장지·리본 고르기는 디자인을 받은 뒤 만들 예정이에요.</p>}
      </div>

      <footer className="builder__bar">
        {/* TODO: 담은 꽃 시트 (다음 단계) */}
        <button type="button" className="builder__summary">
          <strong>꽃 {fTotal}송이 · 잎 {lTotal} <IconChevronUp /></strong>
          <span>{materialSummary(state)}</span>
        </button>
        <button
          type="button"
          className="builder__next"
          disabled={fTotal === 0}
          onClick={() => navigate('/message')}
        >
          다음
        </button>
      </footer>

      <PickSheet open={!!sheet} onClose={() => setPicking(null)} {...(sheet || {})}
        onSubmit={(d) => { sheet.onSubmit(d); setPicking(null); }} />
    </div>
  );
}
