import BottomSheet from './BottomSheet';
import Stepper from './Stepper';
import { flowerById, leafById, findColor, imgUrl, shortMeaning, materialSummary } from '../lib/catalog';
import { useBouquet, flowerTotal, leafTotal, MAX_FLOWERS, MAX_LEAVES } from '../store/BouquetContext';
import './CartSheet.css';

const IconX = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export default function CartSheet({ open, onClose, onChangeMaterial }) {
  const { state, dispatch } = useBouquet();
  const fTotal = flowerTotal(state);
  const lTotal = leafTotal(state);

  const rows = [
    ...Object.entries(state.flowers).map(([key, n]) => {
      const [fid, cid] = key.split(':');
      const f = flowerById[fid];
      const c = findColor(f.colors, cid);
      return {
        key, n, img: c.images[0].src, title: f.name,
        sub: [c.label, shortMeaning(c.meaning)].filter(Boolean).join(' · '),
        canAdd: fTotal < MAX_FLOWERS,
        set: (v) => dispatch({ type: 'setFlowers', updates: { [key]: v } }),
        remove: () => dispatch({ type: 'removeFlower', key }),
      };
    }),
    ...Object.entries(state.leaves).map(([id, n]) => {
      const l = leafById[id];
      return {
        key: id, n, img: l.images[0].src, title: l.name, sub: '잎',
        canAdd: lTotal < MAX_LEAVES,
        set: (v) => dispatch({ type: 'setLeaves', updates: { [id]: v } }),
        remove: () => dispatch({ type: 'removeLeaf', id }),
      };
    }),
  ];

  return (
    <BottomSheet open={open} onClose={onClose} label="담은 꽃">
      <div className="cart__head">
        <h2 className="sheet-title">담은 꽃 <span className="cart__count">{fTotal + lTotal}</span></h2>
        {rows.length > 0 && (
          <button type="button" className="cart__clear" onClick={() => dispatch({ type: 'clearItems' })}>모두 비우기</button>
        )}
      </div>

      <ul className="cart__list">
        {rows.map((r) => (
          <li key={r.key} className="cart__row">
            <img className="cart__img" src={imgUrl(r.img)} alt="" loading="lazy" />
            <div className="cart__text">
              <strong>{r.title}</strong>
              <span>{r.sub}</span>
            </div>
            <Stepper value={r.n} onChange={(v) => (v <= 0 ? r.remove() : r.set(v))} canAdd={r.canAdd} label={r.title} />
            <button type="button" className="cart__remove" onClick={r.remove} aria-label={`${r.title} 빼기`}><IconX /></button>
          </li>
        ))}
        {rows.length === 0 && <li className="cart__empty">아직 담은 꽃이 없어요</li>}
      </ul>

      <div className="cart__material">
        <span>{materialSummary(state)}</span>
        <button type="button" className="cart__change" onClick={onChangeMaterial}>바꾸기</button>
      </div>

      <button type="button" className="btn-primary" onClick={onClose}>닫기</button>
    </BottomSheet>
  );
}
