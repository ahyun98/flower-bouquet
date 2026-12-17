import { useId, useMemo } from 'react';
import { composeBouquet } from '../lib/compose';
import { imgUrl } from '../lib/catalog';

export default function BouquetPreview({ state, className }) {
  const { layers, viewBox } = useMemo(() => composeBouquet(state), [state]);
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      className={className}
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="꽃다발 미리보기"
    >
      <defs>
        {layers.filter((l) => l.clipBelow).map((l) => (
          <clipPath key={l.key} id={`${uid}-${l.key}`}>
            <rect x="-5000" y="-5000" width="10000" height={l.clipBelow + 5000} />
          </clipPath>
        ))}
      </defs>
      {layers.map((l) => (
        <image
          key={l.key}
          clipPath={l.clipBelow ? `url(#${uid}-${l.key})` : undefined}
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
