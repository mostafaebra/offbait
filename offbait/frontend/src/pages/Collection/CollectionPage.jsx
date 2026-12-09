import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { listProducts } from '../../shared/api/catalog'
import { toApiError } from '../../shared/api/errors'
import Button from '../../shared/components/Button/Button'
import ErrorAlert from '../../shared/components/ErrorAlert/ErrorAlert'
import PageState from '../../shared/components/PageState/PageState'
import ProductGrid from '../../shared/components/ProductGrid/ProductGrid'
import { useAsync } from '../../shared/hooks/useAsync'
import { useTitle } from '../../shared/hooks/useTitle'
import FilterDrawer from './components/FilterDrawer/FilterDrawer'
import Toolbar from './components/Toolbar/Toolbar'
import { countFilters, readFilters, writeFilters } from './resources/filters'
import styles from './CollectionPage.module.css'

export default function CollectionPage() {
  useTitle('Shop')
  const [params, setParams] = useSearchParams()
  const filters = readFilters(params)
  const key = params.toString()
  const { data, error, loading, reload } = useAsync(() => listProducts(filters), key)
  const [more, setMore] = useState({ key, items: [], page: 1, busy: false, error: null })
  const [open, setOpen] = useState(false)
  useEffect(() => setMore({ key, items: [], page: 1, busy: false, error: null }), [key])

  const apply = (next) => {
    setOpen(false)
    setParams(writeFilters(next), { replace: true })
  }
  const loadMore = async () => {
    setMore((m) => ({ ...m, busy: true, error: null }))
    try {
      const next = await listProducts({ ...filters, page: more.page + 1 })
      setMore((m) => (m.key === key ? { ...m, items: [...m.items, ...next.items], page: m.page + 1, busy: false } : m))
    } catch (caught) {
      setMore((m) => ({ ...m, busy: false, error: toApiError(caught) }))
    }
  }

  const items = data ? [...data.items, ...(more.key === key ? more.items : [])] : []
  return (
    <>
      <header className={`container ${styles.head}`}>
        <p className="label"><Link to="/">Home</Link> / Shop</p>
        <h1>The collection</h1>
        <p>Washed, oversized, made to stand out.</p>
        {filters.q && (
          <p>Results for <strong>“{filters.q}”</strong> · <button type="button" className="textLink" onClick={() => apply({ ...filters, q: '' })}>Clear search</button></p>
        )}
      </header>
      <Toolbar total={data?.total} active={countFilters(filters)} sort={filters.sort}
        onSort={(sort) => apply({ ...filters, sort })} onOpenFilters={() => data && setOpen(true)} />
      <div className={`container ${styles.results}`} aria-busy={loading}>
        {!data && <PageState error={error} onRetry={reload} />}
        {data && data.total === 0 && (
          <div className={styles.empty}>
            <h3>Nothing caught{filters.q ? ` for “${filters.q}”` : ''}.</h3>
            <p>No pieces match. Try removing a filter or using a shorter word.</p>
            <Button variant="secondary" onClick={() => setParams({}, { replace: true })}>Back to the collection</Button>
          </div>
        )}
        {data && data.total > 0 && (
          <>
            <ProductGrid items={items} currency={data.currency} eagerCount={2} />
            <p className={styles.showing}>Showing {items.length} of {data.total}</p>
            <ErrorAlert error={more.error} />
            {items.length < data.total && <Button variant="secondary" loading={more.busy} onClick={loadMore}>Load more</Button>}
          </>
        )}
      </div>
      {open && <FilterDrawer filters={filters} facets={data.facets} onApply={apply} onClose={() => setOpen(false)} />}
    </>
  )
}
