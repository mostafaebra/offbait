import Icon from '../../../../shared/components/Icon/Icon'
import OrderItems from '../../../../shared/components/OrderItems/OrderItems'
import SummaryRows from '../../../../shared/components/SummaryRows/SummaryRows'
import { money } from '../../../../shared/lib/format'
import { shippingText, totalText } from '../../../../shared/lib/totals'
import styles from './ConfirmationCard.module.css'

export default function ConfirmationCard({ order }) {
  return (
    <section className={`card ${styles.card}`}>
      <div className={styles.head}>
        <div><p className="label">Order</p><p className={styles.number}>#{order.number}</p></div>
        {/* Only claim an email was sent if one really was. */}
        <p className={styles.sent}>{order.confirmation_sent ? 'Confirmation sent to' : 'Order placed for'}<br />{order.email}</p>
      </div>
      <div className={styles.delivery}>
        <Icon name="truck" size={20} />
        <div>
          <p><strong>Delivery</strong></p>
          <p>Shipping to {order.street}, {order.city}, {order.country}. We’ll reach you on {order.phone}.</p>
        </div>
      </div>
      <OrderItems order={order} />
      <SummaryRows total={totalText(order.total, order.currency)} rows={[
        ['Subtotal', money(order.subtotal, order.currency)],
        ['Shipping', shippingText(order.shipping_fee, order.currency)],
        ['Payment', order.payment_method],
      ]} />
    </section>
  )
}
