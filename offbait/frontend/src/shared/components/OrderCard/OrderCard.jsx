import { formatDate, money } from '../../lib/format'
import Button from '../Button/Button'
import ProductImage from '../ProductImage/ProductImage'
import StatusBadge from '../StatusBadge/StatusBadge'
import styles from './OrderCard.module.css'

export default function OrderCard({ order }) {
  return (
    <article className={styles.card}>
      <div className={styles.head}><strong>Order #{order.number}</strong><span className="muted">{formatDate(order.created_at)}</span></div>
      <div className={styles.thumbs}>
        {order.items.map((item, i) => <ProductImage key={i} base={item.image} alt={`${item.name}, ${item.color_name}`} sizes="48px" />)}
      </div>
      <dl className={styles.facts}>
        <div><dt className="label">Total</dt><dd><strong>{money(order.total, order.currency)}</strong></dd></div>
        <div><dt className="label">Payment</dt><dd><StatusBadge status={order.payment_status} /></dd></div>
        <div><dt className="label">Status</dt><dd><StatusBadge status={order.fulfillment_status} /></dd></div>
      </dl>
      <Button variant="secondary" to={`/account/orders/${order.number}`}>View order</Button>
    </article>
  )
}
