import { useEffect, useState } from 'react';
import { loadImage } from '../lib/canvasImage';

const loaded = new Set();   // 이미 불러온 이미지 (다시 그릴 때 스켈레톤 없이 바로)

/*
  이미지가 있는 목록 카드: 이미지를 불러오는 동안 카드 모양 스켈레톤을 은은하게 깜빡이며 보여줌
  - 다 불러오면 내용이 부드럽게 나타남
  - 이미 불러온 이미지면 스켈레톤 없이 바로 보임
*/
export default function ImgCard({ src, className, onClick, children, dots = false }) {
  const [ready, setReady] = useState(() => loaded.has(src));
  const [fade, setFade] = useState(false);
  useEffect(() => {
    if (loaded.has(src)) { setReady(true); return undefined; }
    setReady(false);
    let cancelled = false;
    const done = () => { loaded.add(src); if (!cancelled) { setReady(true); setFade(true); } };
    loadImage(src).then(done, done);   // 실패해도 카드는 보여줌
    return () => { cancelled = true; };
  }, [src]);

  return (
    <button type="button" className={`${className}${ready ? (fade ? ' is-fadein' : '') : ' is-skeleton'}`}
      onClick={onClick} aria-busy={!ready}>
      {ready ? children : (
        <>
          <span className="skel skel--img" />
          {dots && <span className="skel skel--dots" />}
          <span className="skel skel--line" />
          <span className="skel skel--line skel--short" />
        </>
      )}
    </button>
  );
}
