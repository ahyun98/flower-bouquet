import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BouquetPreview from '../components/BouquetPreview';
import CanvasImg from '../components/CanvasImg';
import HelpModal from '../components/HelpModal';
import PickSheet from '../components/PickSheet';
import FilterSheet from '../components/FilterSheet';
import CartSheet from '../components/CartSheet';
import RecommendSheet from '../components/RecommendSheet';
import { IconHelp, IconBack, IconSearch, IconFilter, IconShuffle, IconUndo, IconSparkle, IconChevronUp } from '../components/Icons';
import { FLOWERS, LEAVES, THEMES, WRAPPINGS, RIBBONS } from '../data/flowers';
import { imgUrl, repColor, allMeanings, SWATCH, MAT_SWATCH, COLOR_GROUPS, materialSummary, wrappingById, linerById, ribbonById, findColor } from '../lib/catalog';
import { linerKindFor, sizeFor } from '../lib/compose';
import { useBouquet, flowerTotal, leafTotal, MAX_FLOWERS, MAX_LEAVES } from '../store/BouquetContext';
import './BouquetBuilder.css';

// 미리보기 배경: 강제 다크모드에서도 밝게 유지되도록 배경색 대신 1px 이미지로 깖
// ?dev 로 한 번 열면 이 탭에서는 계속 배치 번호 표시 (추천 꽃다발 seed 고르기용)
const DEV = (() => {
  try {
    if (new URLSearchParams(window.location.search).has('dev')) sessionStorage.setItem('dev', '1');
    return sessionStorage.getItem('dev') === '1';
  } catch { return false; }
})();
const PREVIEW_BG = { background: `url(${import.meta.env.BASE_URL}images/ui/bg-light.png) 0 0 / 100% 100%` };

const TABS = [
  { id: 'flower', label: '꽃' },
  { id: 'leaf', label: '잎' },
  { id: 'wrap', label: '포장지·리본' },
];

// 검색: 이름 또는 꽃말
const matches = (q, ...texts) => !q || texts.some((t) => t && t.includes(q));

// 필터: 한 색이라도 (선택 테마 중 하나) && (선택 색 중 하나) 를 만족하면 표시
const passFilter = (f, { themes, colors }) =>
  f.colors.some((c) =>
    (themes.length === 0 || c.themes.some((t) => themes.includes(t))) &&
    (colors.length === 0 || colors.includes(c.group)));

// 포장지·리본 카드 목록
const WRAP_ITEMS = WRAPPINGS.flatMap((w) => w.colors.map((c) => {
  const img = c.sizes.m || c.sizes.l;
  return { key: `${w.id}:${c.id}`, type: w.id, color: c.id, label: c.label, sub: w.name, imgs: [img.back, img.front] };
}));
// 속지: 색만 고름 (모양은 꽃다발 크기로 자동). 썸네일은 현재 크기의 모양으로
const linerItems = (kind) => linerById[kind].colors.map((c) => ({
  key: `liner:${c.id}`, color: c.id, label: c.label, sub: '속지', imgs: [c.src],
}));
const RIBBON_ITEMS = RIBBONS.flatMap((r) => r.colors.map((c) => ({
  key: `${r.id}:${c.id}`, type: r.id, color: c.id, label: c.label, sub: r.name, imgs: [c.src],
})));
const colorOptions = (items) => [...new Map(items.map((i) => [i.color, { id: i.color, label: i.label, swatch: MAT_SWATCH[i.color] }])).values()];

export default function BouquetBuilder() {
  const navigate = useNavigate();
  const { state, dispatch, canUndo } = useBouquet();
  const [tab, setTab] = useState('flower');
  const [query, setQuery] = useState('');
  const [picking, setPicking] = useState(null);   // { kind: 'flower'|'leaf', id }
  const [open, setOpen] = useState(null);         // 'filter' | 'cart' | 'recommend' | 'matFilter'
  const [filter, setFilter] = useState({ themes: [], colors: [] });
  const [matTab, setMatTab] = useState('wrapping');
  const [matFilter, setMatFilter] = useState({ themes: [], colors: [] });

  const fTotal = flowerTotal(state);
  const lTotal = leafTotal(state);
  const q = query.trim();

  const flowerCards = useMemo(
    () => FLOWERS.filter((f) => passFilter(f, filter) && matches(q, f.name, ...f.colors.map((c) => c.meaning))),
    [q, filter],
  );
  const filterCount = filter.themes.length + filter.colors.length;

  // 포장지 / 속지 / 리본 세그먼트
  const MAT = {
    wrapping: { items: WRAP_ITEMS, value: state.wrapping, byId: wrappingById, action: 'setWrapping', none: '포장지 없음' },
    liner: { items: linerItems(linerKindFor(Math.max(fTotal, 1))), value: state.liner, action: 'setLiner', none: '속지 없음' },
    ribbon: { items: RIBBON_ITEMS, value: state.ribbon, byId: ribbonById, action: 'setRibbon', none: '리본 없음' },
  }[matTab];
  const matItems = MAT.items;
  const matShown = matItems.filter((i) => matFilter.colors.length === 0 || matFilter.colors.includes(i.color));
  const current = MAT.value;
  const currentLabel = (() => {
    if (!current) return MAT.none;
    if (matTab === 'liner') return `${findColor(linerById.single.colors, current.color)?.label ?? ''} 속지`;
    const t = MAT.byId[current.type];
    return `${t.name} ${findColor(t.colors, current.color)?.label ?? ''}`;
  })();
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
        <button type="button" className="icon-btn builder__help" onClick={() => setOpen('help')} aria-label="도움말">
          <IconHelp />
        </button>
        {/* 진행 단계: 1 꽃과 포장지 고르기 / 2 카드 쓰기 / 3 링크로 건네기 */}
        <ol className="builder__progress" aria-label="1 / 3 단계">
          {[0, 1, 2].map((i) => <li key={i} className={i === 0 ? 'is-on' : ''} />)}
        </ol>
      </header>

      <section className="builder__preview" style={PREVIEW_BG}>
        <BouquetPreview state={state} className="builder__svg" />
        {DEV && <p className="builder__seed">배치 #{state.seed}</p>}
        {fTotal === 0 && <p className="builder__empty">아래에서 꽃을 골라 담아 보세요</p>}
        <button type="button" className="builder__recommend" onClick={() => setOpen('recommend')}>
          <IconSparkle /> 추천 받기
        </button>
        <button
          type="button"
          className="builder__shuffle builder__undo"
          onClick={() => dispatch({ type: 'undo' })}
          disabled={!canUndo}
          aria-label="실행취소"
        >
          <IconUndo />
        </button>
        <button
          type="button"
          className="builder__shuffle"
          onClick={() => dispatch({ type: 'shuffle' })}
          disabled={fTotal + lTotal < 1}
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
              <button type="button" className={`filter-btn ${filterCount ? 'is-on' : ''}`} onClick={() => setOpen('filter')}>
                <IconFilter /> 테마·색 필터{filterCount > 0 && <b>{filterCount}</b>}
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
                      className={`card card--flower ${n ? 'is-picked' : ''}`}
                      onClick={() => setPicking({ kind: 'flower', id: f.id })}
                    >
                      {n > 0 && <span className="card__badge">{n}</span>}
                      <img className="card__img" src={imgUrl(repColor(f).images[0].src)} alt="" loading="lazy" />
                      <span className="card__dots" aria-hidden="true">
                        {f.colors.map((c) => (
                          <i key={c.id} style={{ background: SWATCH[c.id] }} />
                        ))}
                      </span>
                      <strong className="card__name">{f.name}</strong>
                      <span className="card__meanings">{allMeanings(f) || ' '}</span>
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

        {tab === 'wrap' && (
          <>
            <div className="builder__tools">
              <div className="segment" role="tablist">
                {[['wrapping', '포장지'], ['liner', '속지'], ['ribbon', '리본']].map(([id, label]) => (
                  <button key={id} type="button" role="tab" aria-selected={matTab === id}
                    className={matTab === id ? 'is-active' : ''}
                    onClick={() => { setMatTab(id); setMatFilter({ themes: [], colors: [] }); }}>
                    {label}
                  </button>
                ))}
              </div>
              <button type="button" className={`filter-btn ${matFilter.colors.length ? 'is-on' : ''}`} onClick={() => setOpen('matFilter')}>
                <IconFilter /> 색 필터{matFilter.colors.length > 0 && <b>{matFilter.colors.length}</b>}
              </button>
            </div>
            <p className="builder__count">{matShown.length}개 · {current ? `${currentLabel} 선택` : currentLabel}</p>
            {matTab === 'liner' && (['xs', 's'].includes(sizeFor(Math.max(fTotal, 1))) ? (
              <p className="builder__hint">속지는 7송이부터 보여요 (S 사이즈는 속지 없음)</p>
            ) : !state.wrapping && (
              <p className="builder__hint">속지는 포장지를 고르면 함께 보여요</p>
            ))}
            <ul className="cards">
              <li>
                <button type="button" className={`card card--mat card--none ${current ? '' : 'is-picked'}`} aria-pressed={!current}
                  onClick={() => dispatch({ type: MAT.action, value: null })}>
                  <span className="card__thumb"><i className="card__noneicon" aria-hidden="true" /></span>
                  <strong className="card__name">선택 없음</strong>
                  <span className="card__sub">{MAT.none}</span>
                </button>
              </li>
              {matShown.map((i) => {
                const picked = !!current && current.type === i.type && current.color === i.color;
                return (
                  <li key={i.key}>
                    <button type="button" className={`card card--mat ${picked ? 'is-picked' : ''}`} aria-pressed={picked}
                      onClick={() => {
                        const value = matTab === 'liner' ? { color: i.color } : { type: i.type, color: i.color };
                        // 선택된 카드를 다시 누르면 해제 (없음)
                        dispatch({ type: MAT.action, value: picked ? null : value });
                      }}>
                      <span className="card__thumb">
                        {i.imgs.map((src) => <CanvasImg key={src} src={imgUrl(src)} />)}
                      </span>
                      <strong className="card__name">{i.label}</strong>
                      <span className="card__sub">{i.sub}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>

      <footer className="builder__bar">
        <button type="button" className="builder__summary" onClick={() => setOpen('cart')}>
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

      <FilterSheet
        open={open === 'filter'}
        onClose={() => setOpen(null)}
        themes={THEMES}
        colors={COLOR_GROUPS}
        value={filter}
        countFor={(d) => FLOWERS.filter((f) => passFilter(f, d)).length}
        onApply={(d) => { setFilter(d); setOpen(null); }}
      />
      <FilterSheet
        open={open === 'matFilter'}
        onClose={() => setOpen(null)}
        colors={colorOptions(matItems)}
        value={matFilter}
        countFor={(d) => matItems.filter((i) => d.colors.length === 0 || d.colors.includes(i.color)).length}
        onApply={(d) => { setMatFilter(d); setOpen(null); }}
      />
      <CartSheet
        open={open === 'cart'}
        onClose={() => setOpen(null)}
        onChangeMaterial={() => { setOpen(null); setTab('wrap'); }}
      />
      <RecommendSheet open={open === 'recommend'} onClose={() => setOpen(null)} />
      <HelpModal open={open === 'help'} onClose={() => setOpen(null)} />

      <PickSheet open={!!sheet} onClose={() => setPicking(null)} {...(sheet || {})}
        onSubmit={(d) => { sheet.onSubmit(d); setPicking(null); }} />
    </div>
  );
}
