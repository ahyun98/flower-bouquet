import { useId, useMemo } from 'react';
import { composeBouquet } from '../lib/compose';
import { imgUrl } from '../lib/catalog';

const Img = ({ l, clip }) => (
  <image
    clipPath={clip}
    href={imgUrl(l.src)}
    x={l.x}
    y={l.y}
    width={l.w}
    height={l.h}
    transform={l.transform}
  />
);

export default function BouquetPreview({ state, className }) {
  const { layers, viewBox, plantMask: pm } = useMemo(() => composeBouquet(state), [state]);
  const uid = useId().replace(/:/g, '');
  const maskId = `${uid}-plants`;

  // 꽃·잎은 한 그룹으로 묶어 포장지 마스크 적용 (레이어 순서상 연속)
  const before = [], plants = [], after = [];
  for (const l of layers) (l.plant ? plants : plants.length ? after : before).push(l);
  const clipOf = (l) => (l.clipBelow ? `url(#${uid}-${l.key})` : undefined);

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
        {pm && (
          <mask id={maskId} maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000" style={{ maskType: 'alpha' }}>
            <rect x="-5000" y="-5000" width="10000" height={pm.cutY + 5000} fill="#fff" />
            <image href={imgUrl(pm.src)} x={pm.x} y={pm.y} width={pm.w} height={pm.h} />
          </mask>
        )}
      </defs>
      {before.map((l) => <Img key={l.key} l={l} clip={clipOf(l)} />)}
      <g mask={pm ? `url(#${maskId})` : undefined}>
        {plants.map((l) => <Img key={l.key} l={l} clip={clipOf(l)} />)}
      </g>
      {after.map((l) => <Img key={l.key} l={l} clip={clipOf(l)} />)}
    </svg>
  );
}
