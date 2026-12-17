import { useState } from 'react';
import BottomSheet from './BottomSheet';
import Chip from './Chip';
import { THEMES } from '../data/flowers';
import { RECIPES } from '../data/recipes';
import { flowerById, leafById, findColor, imgUrl, materialSummary } from '../lib/catalog';
import { useBouquet, flowerTotal, leafTotal } from '../store/BouquetContext';
import './RecommendSheet.css';

export default function RecommendSheet({ open, onClose }) {
  return (
    <BottomSheet open={open} onClose={onClose} label="추천 꽃다발">
      {open && <Body onClose={onClose} />}
    </BottomSheet>
  );
}

function Body({ onClose }) {
  const { state, dispatch } = useBouquet();
  const [theme, setTheme] = useState('사랑');
  const recipe = RECIPES[theme];
  const hasItems = flowerTotal(state) + leafTotal(state) > 0;

  const rows = [
    ...Object.entries(recipe.flowers).map(([key, n]) => {
      const [fid, cid] = key.split(':');
      const f = flowerById[fid];
      const c = findColor(f.colors, cid);
      return { key, img: c.images[0].src, name: f.name, tag: c.label, count: `${n}송이` };
    }),
    ...Object.entries(recipe.leaves).map(([id, n]) => {
      const l = leafById[id];
      return { key: id, img: l.images[0].src, name: l.name.replace(/ \d+$/, ''), tag: '잎', count: `${n}줄기` };
    }),
  ];

  return (
    <div style={{ overflowY: 'auto' }}>
      <h2 className="sheet-title">추천 꽃다발</h2>
      <p className="rec__ask">어떤 마음을 전하고 싶나요?</p>

      <div className="chips chips--scroll">
        {THEMES.map((t) => (
          <Chip key={t} selected={theme === t} onClick={() => setTheme(t)}>{t}</Chip>
        ))}
      </div>

      <p className="rec__title">{recipe.title}</p>
      <ul className="rec__list">
        {rows.map((r) => (
          <li key={r.key} className="rec__row">
            <img className="rec__img" src={imgUrl(r.img)} alt="" loading="lazy" />
            <span className="rec__name"><strong>{r.name}</strong> {r.tag}</span>
            <span className="rec__count">{r.count}</span>
          </li>
        ))}
      </ul>
      <p className="rec__material">{materialSummary(recipe)}</p>
      {hasItems && <p className="rec__warn">지금 담은 꽃은 추천 꽃다발로 바뀌어요</p>}

      <button type="button" className="btn-primary" onClick={() => { dispatch({ type: 'applyRecipe', recipe }); onClose(); }}>
        이대로 담기
      </button>
    </div>
  );
}
