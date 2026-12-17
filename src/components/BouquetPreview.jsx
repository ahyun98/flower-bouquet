import { useMemo } from 'react';
import { composeBouquet, VIEW } from '../lib/compose';
import { imgUrl } from '../lib/catalog';

export default function BouquetPreview({ state, className }) {
  const { layers } = useMemo(() => composeBouquet(state), [state]);
  return (
    <svg
      className={className}
      viewBox={`0 120 ${VIEW.w} ${VIEW.h - 120}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="꽃다발 미리보기"
    >
      {layers.map((l) => (
        <image
          key={l.key}
          href={imgUrl(l.src)}
          x={l.x}
          y={l.y}
          width={l.w}
          height={l.h}
          transform={l.transform}
        />
      ))}
    </svg>
  );
}
