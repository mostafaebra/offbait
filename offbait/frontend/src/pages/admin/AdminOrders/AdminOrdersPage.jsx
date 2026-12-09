import { useLocation, useSearchParams } from 'react-router'
import PageHead from '../../../shared/components/PageHead/PageHead'
import PageState from '../../../shared/components/PageState/PageState'
import Pager from '../../../shared/components/Pager/Pager'
import { useAsync } from '../../../shared/hooks/useAsync'
import OrderRow from './components/OrderRow/OrderRow'
import OrderSearch from './components/OrderSearch/OrderSearch'
import StatusTabs from './components/StatusTabs/StatusTabs'
import { loadOrders } from './resources/api'

export default function AdminOrdersPage() {
  const [params, setParams] = useSearchParams()
  const status = params.get('status') ?? 'all'
  const page = Number(params.get('page')) || 1
  // The search text can be a name or phone number, so it stays out of the address bar.
  const q = useLocation().state?.q ?? ''
  const show = (next, query = q) => setParams(next, { state: { q: query } })
  const key = `${status}|${page}|${q}`
  const { data, error, key: loaded, reload } = useAsync(() => loadOrders({ status, page, q }), key)

  return (
    <>
      <PageHead title="Orders" />
      <StatusTabs value={status} onChange={(next) => show({ status: next })} />
      <OrderSearch key={q} initial={q} onSearch={(query) => show({ status }, query)} />
      {!data || loaded !== key ? <PageState error={error} onRetry={reload} /> : (
        <>
          {data.orders.map((order) => <OrderRow key={order.number} order={order} />)}
          {!data.orders.length && <p className="card">{q ? 'No orders match that search.' : 'No orders here yet.'}</p>}
          <Pager page={data.page} pageSize={data.page_size} total={data.total}
            onPage={(next) => show({ status, page: next })} />
        </>
      )}
    </>
  )
}
