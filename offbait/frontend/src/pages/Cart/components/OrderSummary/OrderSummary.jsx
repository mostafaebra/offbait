import { Link } from 'react-router'
import { useAuth } from '../../../../app/providers/AuthProvider'
import Button from '../../../../shared/components/Button/Button'
import ErrorAlert from '../../../../shared/components/ErrorAlert/ErrorAlert'
import Icon from '../../../../shared/components/Icon/Icon'
import SummaryRows from '../../../../shared/components/SummaryRows/SummaryRows'
import { STORE } from '../../../../shared/config/store'
import { money } from '../../../../shared/lib/format'
import { shippingText, totalText } from '../../../../shared/lib/totals'
import styles from './OrderSummary.module.css'

export default function OrderSummary({ quote, busy }) {
  const { user } = useAuth()
  const ready = quote.can_checkout && !busy
  return (
    <aside className={`card ${styles.summary}`}>
      <h3>Order summary</h3>
      <SummaryRows total={totalText(quote.total, quote.currency)} rows={[
        ['Subtotal', quote.subtotal === null ? '[SUBTOTAL]' : money(quote.subtotal, quote.currency)],
        ['Shipping', shippingText(quote.shipping_fee, quote.currency)],
      ]} />
      <p className={styles.note}>You pay in cash when your order is delivered.</p>
      <ErrorAlert error={quote.blocker} />
      {ready ? <Button to="/checkout" icon="lock">Proceed to checkout</Button>
        : <Button icon="lock" disabled>Proceed to checkout</Button>}
      <Button to="/shop" variant="secondary" className={styles.continue}>Continue shopping</Button>
      {!user && <Link to="/login" state={{ from: '/cart' }} className={`textLink ${styles.signin}`}>Have an account? Sign in for a faster checkout</Link>}
      <div className={styles.trust}>
        <span><Icon name="lock" size={14} /> Secure checkout</span>
        <span><Icon name="returns" size={14} /> {STORE.returnsShort}</span>
      </div>
    </aside>
  )
}
