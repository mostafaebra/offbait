import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { getProduct } from '../../shared/api/catalog'
import Button from '../../shared/components/Button/Button'
import PageState from '../../shared/components/PageState/PageState'
import ProductGrid from '../../shared/components/ProductGrid/ProductGrid'
import SizeGuideSheet from '../../shared/components/SizeGuideSheet/SizeGuideSheet'
import Swatches from '../../shared/components/Swatches/Swatches'
import { useAsync } from '../../shared/hooks/useAsync'
import { useTitle } from '../../shared/hooks/useTitle'
import { money } from '../../shared/lib/format'
import BuyBox from './components/BuyBox/BuyBox'
import DeliveryNote from './components/DeliveryNote/DeliveryNote'
import Gallery from './components/Gallery/Gallery'
import ProductInfo from './components/ProductInfo/ProductInfo'
import { relatedTo } from './resources/view'
import styles from './ProductPage.module.css'

export default function ProductPage() {
  const { slug } = useParams()
  const [params, setParams] = useSearchParams()
  const { data, error, loading, key, reload } = useAsync(() => getProduct(slug), slug)
  const [view, setView] = useState('front')
  const product = key === slug ? data : null
  useTitle(product?.name)

  if (error) {
    return (
      <div className="container narrow stack" style={{ paddingBlock: 24 }}>
        <PageState error={error} onRetry={reload} />
        <Button to="/shop" variant="secondary">Back to the collection</Button>
      </div>
    )
  }
  if (!product || loading) return <PageState />

  const colorway = product.colorways.find((c) => c.slug === params.get('color')) ?? product.colorways[0]
  const related = relatedTo(product, slug, colorway.slug)
  const guideOpen = params.get('guide') === '1'
  const update = (changes) => {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
    setParams(next, { replace: true, preventScrollReset: true })
  }

  return (
    <div className="container">
      <p className={`label ${styles.crumbs}`}><Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / {product.name}</p>
      <div className={styles.layout}>
        <Gallery name={product.name} colorway={colorway} view={view} onView={setView} />
        <div className="stack">
          <p className={`label ${styles.crumbsPhone}`}><Link to="/shop">Shop</Link> / {product.name}</p>
          <h1>{product.name}</h1>
          <p className={styles.price}>{money(product.price, product.currency)}</p>
          <p className="muted">{product.description}</p>
          <Swatches colors={product.colorways} value={colorway.slug} onChange={(color) => { setView('front'); update({ color }) }} />
          <BuyBox key={colorway.slug} colorway={colorway} onSizeGuide={() => update({ guide: '1' })} />
          <DeliveryNote />
          <ProductInfo product={product} />
        </div>
      </div>
      {related.length > 0 && (
        <section className={styles.related}>
          <h2>You might also like</h2>
          <ProductGrid items={related} currency={product.currency} />
        </section>
      )}
      {guideOpen && (
        <SizeGuideSheet product={product} sizes={colorway.variants.map((v) => v.size)} onClose={() => update({ guide: null })} />
      )}
    </div>
  )
}
