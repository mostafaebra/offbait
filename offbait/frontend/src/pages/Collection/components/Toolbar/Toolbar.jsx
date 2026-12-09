import Icon from '../../../../shared/components/Icon/Icon'
import { SORTS } from '../../resources/filters'
import styles from './Toolbar.module.css'

export default function Toolbar({ total, active, sort, onSort, onOpenFilters }) {
  return (
    <div className={styles.bar}>
      <div className={`container ${styles.row}`}>
        <button type="button" className={`label ${styles.filter}`} onClick={onOpenFilters}>
          <Icon name="filter" size={18} /> Filter {active > 0 && <span>({active})</span>}
        </button>
        <p className={styles.count} aria-live="polite">{total ?? '–'} {total === 1 ? 'product' : 'products'}</p>
        <label>
          <span className="visuallyHidden">Sort by</span>
          <select className={styles.sort} value={sort} onChange={(e) => onSort(e.target.value)}>
            {SORTS.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          </select>
        </label>
      </div>
    </div>
  )
}
