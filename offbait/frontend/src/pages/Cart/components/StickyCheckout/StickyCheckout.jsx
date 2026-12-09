import Button from '../../../../shared/components/Button/Button'
import { totalText } from '../../../../shared/lib/totals'
import styles from './StickyCheckout.module.css'

/** Phone only: the total and checkout button stay in reach. */
export default function StickyCheckout({ quote, busy }) {
  if (!quote.can_checkout || busy) return null
  return (
    <div className={styles.bar}>
      <div><p className="label">Total</p><strong>{totalText(quote.total, quote.currency)}</strong></div>
      <Button to="/checkout" icon="lock">Checkout</Button>
    </div>
  )
}
