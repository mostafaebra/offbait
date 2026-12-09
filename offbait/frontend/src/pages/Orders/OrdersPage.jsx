import { Link } from 'react-router'
import OrderCard from '../../shared/components/OrderCard/OrderCard'
import PageState from '../../shared/components/PageState/PageState'
import { useAsync } from '../../shared/hooks/useAsync'
import { useTitle } from '../../shared/hooks/useTitle'
import NoOrders from './components/NoOrders/NoOrders'
import { loadOrders } from './resources/api'

export default function OrdersPage() {
  useTitle('Orders')
  const { data, error, reload } = useAsync(loadOrders, 'orders')
  if (!data) return <PageState error={error} onRetry={reload} />
  return (
    <div className="container narrow stack" style={{ paddingBlock: '18px 48px' }}>
      <p className="label"><Link to="/account">My account</Link> / Orders</p>
      <h1>Your orders</h1>
      {data.orders.map((order) => <OrderCard key={order.number} order={order} />)}
      {!data.orders.length && <NoOrders />}
    </div>
  )
}
