import { Link, useParams } from 'react-router'
import OrderItems from '../../shared/components/OrderItems/OrderItems'
import PageState from '../../shared/components/PageState/PageState'
import StatusBadge from '../../shared/components/StatusBadge/StatusBadge'
import SummaryRows from '../../shared/components/SummaryRows/SummaryRows'
import { useAsync } from '../../shared/hooks/useAsync'
import { useTitle } from '../../shared/hooks/useTitle'
import { formatDate, money } from '../../shared/lib/format'
import { shippingText, totalText } from '../../shared/lib/totals'
import DeliveryAddress from './components/DeliveryAddress/DeliveryAddress'
import { loadOrder } from './resources/api'

export default function OrderDetailsPage() {
  const { number } = useParams()
  useTitle(`Order ${number}`)
  const { data, error, reload } = useAsync(() => loadOrder(number), number)
  if (!data) return <PageState error={error} onRetry={reload} />
  const { order } = data
  return (
    <div className="container narrow stack" style={{ paddingBlock: '18px 48px' }}>
      <p className="label"><Link to="/account/orders">Orders</Link> / {order.number}</p>
      <h1>Order #{order.number}</h1>
      <p>{formatDate(order.created_at)} · <StatusBadge status={order.payment_status} /> <StatusBadge status={order.fulfillment_status} /></p>
      <section className="card stack">
        <OrderItems order={order} />
        <SummaryRows total={totalText(order.total, order.currency)} rows={[
          ['Subtotal', money(order.subtotal, order.currency)],
          ['Shipping', shippingText(order.shipping_fee, order.currency)],
          ['Payment', order.payment_method],
        ]} />
      </section>
      <DeliveryAddress order={order} />
    </div>
  )
}
