import Button from '../../../shared/components/Button/Button'
import PageHead from '../../../shared/components/PageHead/PageHead'
import PageState from '../../../shared/components/PageState/PageState'
import { useAsync } from '../../../shared/hooks/useAsync'
import ProductRow from './components/ProductRow/ProductRow'
import { loadProducts } from './resources/api'

export default function AdminProductsPage() {
  const { data, error, reload } = useAsync(loadProducts, 'admin-products')
  if (!data) return <PageState error={error} onRetry={reload} />
  return (
    <>
      <PageHead title="Products">
        <Button to="/admin/products/new" icon="plus">Add product</Button>
      </PageHead>
      {data.products.map((product) => <ProductRow key={product.id} product={product} />)}
      {!data.products.length && <p className="card">No products yet. Press “Add product” to create your first one.</p>}
    </>
  )
}
