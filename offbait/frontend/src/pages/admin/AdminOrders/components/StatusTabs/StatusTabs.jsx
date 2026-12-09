import styles from './StatusTabs.module.css'

const OPTIONS = [['all', 'All'], ['unfulfilled', 'Unfulfilled'], ['fulfilled', 'Fulfilled'], ['cancelled', 'Cancelled']]

export default function StatusTabs({ value, onChange }) {
  return (
    <div className={styles.tabs} role="group" aria-label="Filter by status">
      {OPTIONS.map(([key, label]) => (
        <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)}>{label}</button>
      ))}
    </div>
  )
}
