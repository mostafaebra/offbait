import Icon from '../Icon/Icon'
import styles from './StatusBadge.module.css'

const LABELS = {
  pending: ['Due on delivery', 'box', false], paid: ['Paid', 'check', true],
  unfulfilled: ['Unfulfilled', 'box', false], fulfilled: ['Fulfilled', 'check', true],
  cancelled: ['Cancelled', 'close', false], void: ['Nothing due', 'box', false],
}

export default function StatusBadge({ status }) {
  const [text, icon, good] = LABELS[status] ?? [status, 'box', false]
  return <span className={`${styles.badge} ${good ? styles.good : ''}`}><Icon name={icon} size={12} /> {text}</span>
}
