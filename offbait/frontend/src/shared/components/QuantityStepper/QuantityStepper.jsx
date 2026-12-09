import Icon from '../Icon/Icon'
import styles from './QuantityStepper.module.css'

export default function QuantityStepper({ value, onChange, max = 10 }) {
  return (
    <div className={styles.stepper} role="group" aria-label="Quantity">
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity"><Icon name="minus" size={16} /></button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity"><Icon name="plus" size={16} /></button>
    </div>
  )
}
