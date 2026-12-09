import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import Button from '../../../../../shared/components/Button/Button'
import Icon from '../../../../../shared/components/Icon/Icon'
import PageHead from '../../../../../shared/components/PageHead/PageHead'
import PageState from '../../../../../shared/components/PageState/PageState'
import { useAsync } from '../../../../../shared/hooks/useAsync'
import { loadCategories, loadProduct } from '../../resources/api'
import ColorEditor from '../ColorEditor/ColorEditor'
import DetailsForm from '../DetailsForm/DetailsForm'
import PublishBar from '../PublishBar/PublishBar'

export default function ProductEditor({ id }) {
  const navigate = useNavigate()
  const justCreated = useLocation().state?.created
  const { data, error, reload } = useAsync(() => (id ? loadProduct(id) : Promise.resolve(null)), id ?? 'new')
  const { data: categories } = useAsync(loadCategories, 'categories')
  const [changed, setChanged] = useState(null) // the product as returned by our latest change
  const [adding, setAdding] = useState(false)
  const product = changed ?? data?.product

  const saved = (next) => {
    if (id) setChanged(next)
    else navigate(`/admin/products/${next.id}`, { replace: true, state: { created: true } })
  }
  const back = <Link to="/admin" className="textLink"><Icon name="arrowLeft" size={14} /> All products</Link>

  if (id && !product) return <>{back}<PageState error={error} onRetry={reload} /></>

  const newColorOpen = product && (adding || !product.colors.length)
  return (
    <>
      {back}
      <PageHead title={product ? product.name : 'New product'} />
      {product && <PublishBar product={product} onChange={setChanged} onDeleted={() => navigate('/admin', { replace: true })} />}
      {justCreated && !product.colors.length && (
        <p className="card" role="status">Product saved. Next: add a color below, then its photos.</p>
      )}
      <DetailsForm product={product} categories={categories ?? []} onSaved={saved} />
      {product && (
        <>
          <h2>Colors &amp; photos</h2>
          {product.colors.map((color) => (
            <ColorEditor key={color.id} productId={product.id} color={color} onChange={setChanged} />
          ))}
          {newColorOpen ? (
            <ColorEditor productId={product.id} onChange={(next) => { setChanged(next); setAdding(false) }}
              onCancel={product.colors.length ? () => setAdding(false) : null} />
          ) : (
            <Button variant="secondary" icon="plus" onClick={() => setAdding(true)}>Add another color</Button>
          )}
        </>
      )}
      {!product && <p className="muted">After saving you can add colors, sizes and photos.</p>}
    </>
  )
}
