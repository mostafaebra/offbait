import { MEASURES, westernDigits } from '../../resources/form'
import styles from './SizeChartFields.module.css'

export default function SizeChartFields({ sizes, chart, errors, onChange }) {
  const set = (size, measure, value) => onChange({ ...chart, [size]: { ...chart[size], [measure]: westernDigits(value) } })
  const bad = Object.entries(errors).find(([name]) => name.startsWith('size_chart'))

  return (
    <fieldset className={styles.fieldset}>
      <legend className="label">Size guide, in cm (optional)</legend>
      {!sizes.length ? <p className="muted">Add a color with sizes first, then fill in the measurements here.</p> : (
        <table className={styles.table}>
          <thead><tr><th>Size</th>{MEASURES.map(([key, label]) => <th key={key}>{label}</th>)}</tr></thead>
          <tbody>
            {sizes.map((size) => (
              <tr key={size}>
                <th scope="row">{size}</th>
                {MEASURES.map(([key, label]) => (
                  <td key={key}>
                    <input inputMode="decimal" maxLength={5} aria-label={`${label} for size ${size}`}
                      aria-invalid={Boolean(errors[`size_chart.${size}.${key}`]) || undefined}
                      value={chart[size]?.[key] ?? ''} onChange={(e) => set(size, key, e.target.value)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {bad && <p className={styles.error}>Use numbers up to 300, with one decimal at most.</p>}
    </fieldset>
  )
}
