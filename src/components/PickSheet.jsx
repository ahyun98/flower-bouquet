import BottomSheet from './BottomSheet';
import Stepper from './Stepper';
import { imgUrl } from '../lib/catalog';
import './PickSheet.css';

/*
  꽃 색 고르기 / 잎 담기 공용 시트
  rows: [{ key, img, title, sub }]
  values: { key: count } 지금 담긴 수   room: 이 시트 밖에서 이미 담긴 수를 뺀 남은 자리
  onChange(key, count): 누를 때마다 바로 꽃다발에 반영 (시트 뒤 미리보기도 바로 바뀜)
*/
export default function PickSheet({ open, onClose, title, subtitle, rows, values, room, unit, onChange }) {
  return (
    <BottomSheet open={open} onClose={onClose} label={title} peek>
      {open && <Body {...{ onClose, title, subtitle, rows, values, room, unit, onChange }} />}
    </BottomSheet>
  );
}

function Body({ onClose, title, subtitle, rows, values, room, unit, onChange }) {
  const total = Object.values(values).reduce((a, b) => a + b, 0);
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
              {r.sub && <span>{r.sub}</span>}   {/* 색별 꽃말 전체 */}
            </div>
            <Stepper
              value={values[r.key] || 0}
              onChange={(v) => onChange(r.key, Math.max(0, v))}
              canAdd={total < room}
              label={r.title}
              strongPlus
            />
          </li>
        ))}
      </ul>
      {total >= room && <p className="pick__limit">더 담을 수 없어요</p>}
      <button type="button" className="btn-primary" onClick={onClose}>
        {total > 0 ? `${title} ${total}${unit} 담았어요` : '닫기'}
      </button>
    </>
  );
}
