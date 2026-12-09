import { Link } from 'react-router'
import { useCart } from '../../../../app/providers/CartProvider'
import Icon from '../../../../shared/components/Icon/Icon'
import ProductImage from '../../../../shared/components/ProductImage/ProductImage'
import QuantityStepper from '../../../../shared/components/QuantityStepper/QuantityStepper'
import { money, productUrl } from '../../../../shared/lib/format'
import styles from './CartLine.module.css'

export default function CartLine({ line, currency }) {
  const { setQuantity, remove } = useCart()
  const url = productUrl(line.product_slug, line.color_slug)
  const problem = line.problem === 'sold_out' ? 'Sold out — remove it to continue.'
    : line.problem === 'not_enough_stock' ? `Only ${line.stock} left — lower the quantity.` : null
  return (
    <li className={styles.line}>
      <Link to={url}><ProductImage base={line.image} alt={`${line.name}, ${line.color_name}`} sizes="90px" /></Link>
      <div className={styles.info}>
        <div className={styles.head}>
          <Link to={url} className={styles.name}>{line.name}</Link>
          <strong>{money(line.line_total, currency)}</strong>
        </div>
        <p className="muted">Color: {line.color_name} · Size: {line.size}</p>
        <p className="muted">{money(line.unit_price, currency)} each</p>
        {problem && <p className={styles.problem} role="alert">{problem}</p>}
        <div className={styles.actions}>
          <QuantityStepper value={line.quantity} onChange={(q) => setQuantity(line.variant_id, q)} />
          <button type="button" className={`label textLink ${styles.remove}`} onClick={() => remove(line.variant_id)}>
            <Icon name="trash" size={16} /> Remove
          </button>
        </div>
      </div>
    </li>
  )
}
