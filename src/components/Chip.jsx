import './Chip.css';

// variant: 'theme' (선택 시 초록 배경) | 'color' (선택 시 초록 테두리)
export default function Chip({ selected, onClick, swatch, children, variant = 'theme' }) {
  return (
    <button
      type="button"
      className={`chip chip--${variant} ${selected ? 'is-selected' : ''}`}
      aria-pressed={selected}
      onClick={onClick}
    >
      {swatch && <i className="chip__swatch" style={{ background: swatch }} />}
      {children}
    </button>
  );
}

export const ALL_COLORS_SWATCH =
  'conic-gradient(#D23B35, #EE9545, #F2CF55, #7FA56B, #6C9BD8, #9B7FCB, #F2A3B5, #D23B35)';
