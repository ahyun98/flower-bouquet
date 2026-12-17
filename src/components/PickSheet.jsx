import { useMemo, useState } from 'react';
import BottomSheet from './BottomSheet';
import Stepper from './Stepper';
import { imgUrl, shortMeaning } from '../lib/catalog';
import './PickSheet.css';

/*
  꽃 색 고르기 / 잎 담기 공용 시트
  rows: [{ key, img, title, sub }]
  initial: { key: count }   room: 이 시트 밖에서 이미 담긴 수를 뺀 남은 자리
*/
export default function PickSheet({ open, onClose, title, subtitle, rows, initial, room, unit, onSubmit }) {
  return (
    <BottomSheet open={open} onClose={onClose} label={title}>
      {open && <Body {...{ onClose, title, subtitle, rows, initial, room, unit, onSubmit }} />}
    </BottomSheet>
  );
}

function Body({ title, subtitle, rows, initial, room, unit, onSubmit }) {
  const initialTotal = Object.values(initial).reduce((a, b) => a + b, 0);
  // 고를 항목이 하나뿐(단색 꽃·잎)이고 아직 안 담았으면 1부터 시작
  const [draft, setDraft] = useState(() =>
    rows.length === 1 && initialTotal === 0 && room > 0 ? { [rows[0].key]: 1 } : initial);
  const total = useMemo(() => Object.values(draft).reduce((a, b) => a + b, 0), [draft]);
  const set = (key, v) => setDraft((d) => ({ ...d, [key]: Math.max(0, v) }));

  let label = `${title} ${total}${unit} 담기`;
  if (total === 0) label = initialTotal > 0 ? `${title} 빼기` : '담을 수량을 골라 주세요';

  return (
    <>
      <div className="pick__head">
        <h2 className="pick__title">{title}</h2>
        {subtitle && <p className="pick__subtitle">{subtitle}</p>}
      </div>
      <ul className="pick__list">
        {rows.map((r) => (
          <li key={r.key} className="pick__row">
            <img className="pick__img" src={imgUrl(r.img)} alt="" loading="lazy" />
            <div className="pick__text">
              <strong>{r.title}</strong>
              {r.sub && <span>{shortMeaning(r.sub)}</span>}
            </div>
            <Stepper
              value={draft[r.key] || 0}
              onChange={(v) => set(r.key, v)}
              canAdd={total < room}
              label={r.title}
              strongPlus
            />
          </li>
        ))}
      </ul>
      {total >= room && <p className="pick__limit">더 담을 수 없어요</p>}
      <button
        type="button"
        className="btn-primary"
        disabled={total === 0 && initialTotal === 0}
        onClick={() => onSubmit(draft)}
      >
        {label}
      </button>
    </>
  );
}
