import Icon from '../../../../shared/components/Icon/Icon'
import { FACTS } from '../../resources/content'
import styles from './Facts.module.css'

export default function Facts() {
  return (
    <ul className={styles.list}>
      {FACTS.map(([icon, label, value]) => (
        <li key={label} className="card">
          <span className={styles.circle}><Icon name={icon} size={18} /></span>
          <span><span className="label">{label}</span><br /><strong>{value}</strong></span>
        </li>
      ))}
    </ul>
  )
}
