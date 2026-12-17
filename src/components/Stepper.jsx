import { IconMinus, IconPlus } from './Icons';
import './Stepper.css';

export default function Stepper({ value, onChange, canAdd = true, label, strongPlus = false }) {
  return (
    <div className="stepper">
      <button type="button" className="stepper__btn" onClick={() => onChange(value - 1)} disabled={value <= 0} aria-label={`${label} 빼기`}>
        <IconMinus />
      </button>
      <span className="stepper__value" aria-live="polite">{value}</span>
      <button type="button" className={`stepper__btn ${strongPlus ? 'stepper__btn--strong' : ''}`} onClick={() => onChange(value + 1)} disabled={!canAdd} aria-label={`${label} 더하기`}>
        <IconPlus />
      </button>
    </div>
  );
}
