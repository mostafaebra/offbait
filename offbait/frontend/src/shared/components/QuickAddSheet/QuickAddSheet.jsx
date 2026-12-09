import { useState } from 'react'
import { Link } from 'react-router'
import { useCart } from '../../../app/providers/CartProvider'
import { getProduct } from '../../api/catalog'
import { useAsync } from '../../hooks/useAsync'
import { money, productUrl } from '../../lib/format'
import AddedNotice from '../AddedNotice/AddedNotice'
import Button from '../Button/Button'
import ErrorAlert from '../ErrorAlert/ErrorAlert'
import PageState from '../PageState/PageState'
import ProductImage from '../ProductImage/ProductImage'
import Sheet from '../Sheet/Sheet'
import SizePicker from '../SizePicker/SizePicker'
import Swatches from '../Swatches/Swatches'
import styles from './QuickAddSheet.module.css'

export default function QuickAddSheet({ slug, color, onClose }) {
  const { data, error, reload } = useAsync(() => getProduct(slug), slug)
  const { add } = useCart()
  const [colorSlug, setColorSlug] = useState(color)
  const [variantId, setVariantId] = useState(null)
  const [missingSize, setMissingSize] = useState(false)
  const [added, setAdded] = useState(false)
  const colorway = data?.colorways.find((c) => c.slug === colorSlug) ?? data?.colorways[0]

  const submit = () => {
    if (!variantId) return setMissingSize(true)
    add(variantId, 1)
    setAdded(true)
  }

  return (
    <Sheet title="Quick add" header={<span className="label">Quick add</span>} onClose={onClose}>
      {!colorway ? <PageState error={error} onRetry={reload} /> : (
        <div className="stack">
          <div className={styles.summary}>
            <ProductImage base={colorway.image_front} alt={`${data.name}, ${colorway.name}`} sizes="80px" eager />
            <div>
              <p className={styles.name}>{data.name}</p>
              <p>{money(data.price, data.currency)}</p>
              <Link className="textLink" to={productUrl(slug, colorway.slug)} onClick={onClose}>View full details</Link>
            </div>
          </div>
          <Swatches colors={data.colorways} value={colorway.slug}
            onChange={(next) => { setColorSlug(next); setVariantId(null); setAdded(false) }} />
          <SizePicker legend="Size" invalid={missingSize} selected={[variantId]}
            options={colorway.variants.map((v) => ({ value: v.id, label: v.size, soldOut: !v.available }))}
            onToggle={(id) => { setVariantId(id); setMissingSize(false); setAdded(false) }} />
          {missingSize && <ErrorAlert error={{ message: 'Please select a size.' }} />}
          <Button icon="bag" onClick={submit}>Add to cart</Button>
          {added && <AddedNotice onNavigate={onClose} />}
        </div>
      )}
    </Sheet>
  )
}
