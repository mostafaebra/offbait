import { Link } from 'react-router'
import Icon from '../../../../../shared/components/Icon/Icon'
import ProductImage from '../../../../../shared/components/ProductImage/ProductImage'
import { money } from '../../../../../shared/lib/format'
import styles from './ProductRow.module.css'

export default function ProductRow({ product }) {
  const stock = product.stock_total === null ? 'Stock not counted' : `${product.stock_total} in stock`
  return (
    <Link to={`/admin/products/${product.id}`} className={styles.row}>
      {product.image
        ? <ProductImage base={product.image} alt="" sizes="64px" className={styles.thumb} />
        : <span className={styles.noImage}><Icon name="box" /></span>}
      <span className={styles.info}>
        <strong>{product.name}</strong>
        <span className="muted">{product.category} · {product.price === null ? 'No price' : money(product.price)}</span>
        <span className="muted">
          {product.color_count} {product.color_count === 1 ? 'color' : 'colors'} · {stock}
          {product.sold_out_sizes > 0 && ` · ${product.sold_out_sizes} sold out`}
        </span>
        <span className={`${styles.status} ${product.is_live ? styles.live : ''}`}>
          <Icon name={product.is_live ? 'check' : 'alert'} size={14} /> {product.status_note}
        </span>
      </span>
      <Icon name="chevronRight" size={18} />
    </Link>
  )
}
