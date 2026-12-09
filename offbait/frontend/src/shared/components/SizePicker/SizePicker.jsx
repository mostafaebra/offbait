import styles from './SizePicker.module.css'

/** options: [{value, label, soldOut}] ; selected: array of values */
export default function SizePicker({ options, selected, onToggle, invalid, legend }) {
  return (
    <fieldset className={styles.set}>
      <legend className={legend ? 'label' : 'visuallyHidden'}>{legend ?? 'Size'}</legend>
      <div className={styles.row}>
        {options.map((o) => {
          const on = selected.includes(o.value)
          return (
            <button key={o.value} type="button" aria-pressed={on} disabled={o.soldOut}
              aria-label={o.soldOut ? `${o.label}, sold out` : o.label}
              className={`${styles.pill} ${on ? styles.on : ''} ${invalid ? styles.invalid : ''}`}
              onClick={() => onToggle(o.value)}>
              {o.label}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
