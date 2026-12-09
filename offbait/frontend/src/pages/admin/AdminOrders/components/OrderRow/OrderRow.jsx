import { Link } from 'react-router'
import StatusBadge from '../../../../../shared/components/StatusBadge/StatusBadge'
import { formatDate } from '../../../../../shared/lib/format'
import { totalText } from '../../../../../shared/lib/totals'
import styles from './OrderRow.module.css'

export default function OrderRow({ order }) {
  return (
    <Link to={`/admin/orders/${order.number}`} className={styles.row}>
      <span className={styles.line}><strong>#{order.number}</strong><span className="muted">{formatDate(order.created_at)}</span></span>
      <span className={styles.line}>
        <span>{order.full_name} · {order.city}</span>
        <strong>{totalText(order.total, order.currency)}</strong>
      </span>
      <span className="muted">{order.pieces} {order.pieces === 1 ? 'piece' : 'pieces'} · {order.phone}</span>
      <span className={styles.badges}><StatusBadge status={order.fulfillment_status} /> <StatusBadge status={order.payment_status} /></span>
    </Link>
  )
}
