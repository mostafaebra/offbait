import styles from './SummaryRows.module.css'

/** Subtotal / shipping / total, shared by cart, checkout and order pages. */
export default function SummaryRows({ rows, total }) {
  return (
    <dl className={styles.rows}>
      {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      <div className={styles.total}><dt>Total</dt><dd>{total}</dd></div>
    </dl>
  )
}
