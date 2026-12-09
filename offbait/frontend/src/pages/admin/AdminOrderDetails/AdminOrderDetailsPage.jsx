import { useState } from 'react'
import { Link, useParams } from 'react-router'
import Icon from '../../../shared/components/Icon/Icon'
import OrderItems from '../../../shared/components/OrderItems/OrderItems'
import PageHead from '../../../shared/components/PageHead/PageHead'
import PageState from '../../../shared/components/PageState/PageState'
import StatusBadge from '../../../shared/components/StatusBadge/StatusBadge'
import SummaryRows from '../../../shared/components/SummaryRows/SummaryRows'
import { useAsync } from '../../../shared/hooks/useAsync'
import { formatDate, money } from '../../../shared/lib/format'
import { shippingText, totalText } from '../../../shared/lib/totals'
import CustomerCard from './components/CustomerCard/CustomerCard'
import OrderActions from './components/OrderActions/OrderActions'
import { loadOrder } from './resources/api'

export default function AdminOrderDetailsPage() {
  const { number } = useParams()
  const { data, error, reload } = useAsync(() => loadOrder(number), number)
  const [changed, setChanged] = useState(null)
  const order = changed?.number === number ? changed : data?.order
  const back = <Link to="/admin/orders" className="textLink"><Icon name="arrowLeft" size={14} /> All orders</Link>
  if (!order) return <>{back}<PageState error={error} onRetry={reload} /></>

  return (
    <>
      {back}
      <PageHead title={`Order #${order.number}`} />
      <p>{formatDate(order.created_at)} · <StatusBadge status={order.fulfillment_status} /> <StatusBadge status={order.payment_status} /></p>
      <OrderActions order={order} onChange={setChanged} />
      <section className="card stack">
        <OrderItems order={order} />
        <SummaryRows total={totalText(order.total, order.currency)} rows={[
          ['Subtotal', money(order.subtotal, order.currency)],
          ['Shipping', shippingText(order.shipping_fee, order.currency)],
          ['Payment', order.payment_method],
        ]} />
      </section>
      <CustomerCard order={order} />
    </>
  )
}
