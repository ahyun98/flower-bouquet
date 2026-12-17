import { useState } from 'react';
import BottomSheet from './BottomSheet';
import Chip, { ALL_COLORS_SWATCH } from './Chip';

/*
  테마·색 필터 (여러 개 선택 가능)
  themes: 테마 목록 (없으면 테마 영역 숨김)
  colors: [{ id, label, swatch }]
  value: { themes: [], colors: [] }   빈 배열 = 전체
  countFor(draft) → 결과 개수
*/
export default function FilterSheet({ open, onClose, ...rest }) {
  return (
    <BottomSheet open={open} onClose={onClose} label="필터">
      {open && <Body {...rest} />}
    </BottomSheet>
  );
}

const toggle = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

function Body({ themes, colors, value, countFor, onApply, unit = '개' }) {
  const [draft, setDraft] = useState(value);
  const n = countFor(draft);

  return (
    <div style={{ overflowY: 'auto' }}>
      <h2 className="sheet-title">필터</h2>

      {themes && (
        <>
          <p className="sheet-label">테마</p>
          <div className="chips">
            <Chip selected={draft.themes.length === 0} onClick={() => setDraft({ ...draft, themes: [] })}>전체</Chip>
            {themes.map((t) => (
              <Chip key={t} selected={draft.themes.includes(t)} onClick={() => setDraft({ ...draft, themes: toggle(draft.themes, t) })}>
                {t}
              </Chip>
            ))}
          </div>
        </>
      )}

      <p className="sheet-label">색</p>
      <div className="chips">
        <Chip variant="color" swatch={ALL_COLORS_SWATCH} selected={draft.colors.length === 0} onClick={() => setDraft({ ...draft, colors: [] })}>
          모든 색
        </Chip>
        {colors.map((c) => (
          <Chip key={c.id} variant="color" swatch={c.swatch} selected={draft.colors.includes(c.id)}
            onClick={() => setDraft({ ...draft, colors: toggle(draft.colors, c.id) })}>
            {c.label}
          </Chip>
        ))}
      </div>

      <div className="sheet-actions">
        <button type="button" className="btn-secondary" onClick={() => setDraft({ themes: [], colors: [] })}>초기화</button>
        <button type="button" className="btn-primary" disabled={n === 0} onClick={() => onApply(draft)}>
          {n === 0 ? '결과가 없어요' : `${n}${unit} 보기`}
        </button>
      </div>
    </div>
  );
}
