import { money } from '../../lib/format'
import ProductImage from '../ProductImage/ProductImage'
import styles from './OrderItems.module.css'

export default function OrderItems({ order }) {
  return (
    <ul className={styles.items}>
      {order.items.map((item, i) => (
        <li key={i}>
          <span className={styles.thumb}>
            <ProductImage base={item.image} alt="" sizes="48px" />
            <b aria-label={`Quantity ${item.quantity}`}>{item.quantity}</b>
          </span>
          <span className={styles.name}><strong>{item.name}</strong><span className="muted">{item.color_name} / {item.size}</span></span>
          <strong>{money(item.line_total, order.currency)}</strong>
        </li>
      ))}
    </ul>
  )
}
