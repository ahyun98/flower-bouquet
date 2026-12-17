import { useState } from 'react';
import BottomSheet from './BottomSheet';
import Chip from './Chip';
import BouquetPreview from './BouquetPreview';
import { THEMES } from '../data/flowers';
import { RECIPES } from '../data/recipes';
import { useBouquet, flowerTotal, leafTotal } from '../store/BouquetContext';
import './RecommendSheet.css';

// 강제 다크모드에서도 밝게 보이도록 1px 이미지 배경 (BouquetBuilder 와 동일)
const PREVIEW_BG = { background: `url(${import.meta.env.BASE_URL}images/ui/bg-light.png) 0 0 / 100% 100%` };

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
  const [idx, setIdx] = useState(0);
  const list = RECIPES[theme] || [];
  const recipe = list[Math.min(idx, list.length - 1)];
  const hasItems = flowerTotal(state) + leafTotal(state) > 0;

  return (
    <div className="rec">
      <h2 className="sheet-title">추천 꽃다발</h2>
      <p className="rec__ask">어떤 마음을 전하고 싶나요?</p>

      <div className="chips chips--scroll">
        {THEMES.map((t) => (
          <Chip key={t} selected={theme === t} onClick={() => { setTheme(t); setIdx(0); }}>{t}</Chip>
        ))}
      </div>

      <ul className="rec__list">
        {list.map((r, i) => (
          <li key={r.title}>
            <button type="button" className={`rec__row${i === idx ? ' is-on' : ''}`}
              aria-pressed={i === idx} onClick={() => setIdx(i)}>
              <span className="rec__thumb" style={PREVIEW_BG}>
                <BouquetPreview state={r} className="rec__canvas" />
              </span>
              <span className="rec__name">{r.title}</span>
            </button>
          </li>
        ))}
      </ul>

      {hasItems && <p className="rec__warn">지금 담은 꽃은 추천 꽃다발로 바뀌어요</p>}
      <button type="button" className="btn-primary" onClick={() => { dispatch({ type: 'applyRecipe', recipe }); onClose(); }}>
        이대로 담기
      </button>
    </div>
  );
}
