import { Link } from 'react-router'
import { listProducts } from '../../../../shared/api/catalog'
import Icon from '../../../../shared/components/Icon/Icon'
import PageState from '../../../../shared/components/PageState/PageState'
import ProductGrid from '../../../../shared/components/ProductGrid/ProductGrid'
import { useAsync } from '../../../../shared/hooks/useAsync'
import styles from './FeaturedCollection.module.css'

export default function FeaturedCollection() {
  const { data, error, reload } = useAsync(() => listProducts({ page_size: 4 }), 'featured')
  return (
    <section className={styles.section}>
      <div className="container">
      <div className={styles.head}>
        <h2>The collection</h2>
        <Link to="/shop" className="label">View all <Icon name="arrowRight" size={14} /></Link>
      </div>
      {data ? <ProductGrid items={data.items} currency={data.currency} /> : <PageState error={error} onRetry={reload} />}
      </div>
    </section>
  )
}
