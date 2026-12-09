import { Link } from 'react-router'
import { useOverlays } from '../../../app/providers/OverlayProvider'
import { money, productUrl } from '../../lib/format'
import Icon from '../Icon/Icon'
import ProductImage from '../ProductImage/ProductImage'
import Swatches from '../Swatches/Swatches'
import styles from './ProductCard.module.css'

export default function ProductCard({ item, currency, eager }) {
  const { openQuickAdd } = useOverlays()
  const url = productUrl(item.product_slug, item.color_slug)
  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <Link to={url} tabIndex={-1} aria-hidden="true">
          <ProductImage base={item.image_front} alt="" eager={eager} />
        </Link>
        {item.sold_out ? <span className={`${styles.badge} ${styles.soldOut}`}>Sold out</span>
          : item.is_new && <span className={styles.badge}>New</span>}
        {!item.sold_out && (
          <button type="button" className={styles.add} onClick={() => openQuickAdd(item.product_slug, item.color_slug)}
            aria-label={`Quick add ${item.name}, ${item.color_name}`}>
            <Icon name="plus" size={18} /><span>Quick add</span>
          </button>
        )}
      </div>
      <Link to={url} className={styles.name}>{item.name}</Link>
      <p className={styles.color}>{item.color_name}</p>
      <p className={styles.price}>{money(item.price, currency)}</p>
      <Swatches colors={item.colors} value={item.color_slug} productSlug={item.product_slug} />
    </article>
  )
}
