import Icon from '../Icon/Icon'
import styles from './Accordion.module.css'

export default function Accordion({ title, badge, defaultOpen, children }) {
  return (
    <details className={styles.item} open={defaultOpen}>
      <summary className={styles.summary}>
        <span className="label">{title}</span>
        {badge ? <span className={styles.badge}>{badge}</span> : null}
        <span className={styles.chevron}><Icon name="chevronDown" size={18} /></span>
      </summary>
      <div className={styles.content}>{children}</div>
    </details>
  )
}
