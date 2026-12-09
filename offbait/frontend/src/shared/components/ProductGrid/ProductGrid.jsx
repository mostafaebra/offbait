import ProductCard from '../ProductCard/ProductCard'
import styles from './ProductGrid.module.css'

export default function ProductGrid({ items, currency, eagerCount = 0 }) {
  return (
    <div className={styles.grid}>
      {items.map((item, i) => <ProductCard key={item.id} item={item} currency={currency} eager={i < eagerCount} />)}
    </div>
  )
}
