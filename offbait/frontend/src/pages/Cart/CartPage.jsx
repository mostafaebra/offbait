import { useEffect } from 'react'
import { Link } from 'react-router'
import { useCart } from '../../app/providers/CartProvider'
import Icon from '../../shared/components/Icon/Icon'
import PageState from '../../shared/components/PageState/PageState'
import { useQuote } from '../../shared/hooks/useQuote'
import { useTitle } from '../../shared/hooks/useTitle'
import CartLine from './components/CartLine/CartLine'
import EmptyCart from './components/EmptyCart/EmptyCart'
import OrderSummary from './components/OrderSummary/OrderSummary'
import StickyCheckout from './components/StickyCheckout/StickyCheckout'
import { visibleLines } from './resources/lines'
import styles from './CartPage.module.css'

export default function CartPage() {
  useTitle('Your cart')
  const { items, count, remove } = useCart()
  const { data, error, stale, reload } = useQuote()

  // Forget items the store no longer sells.
  useEffect(() => {
    if (data?.missing_variant_ids.length) remove(...data.missing_variant_ids)
  }, [data, remove])

  if (!items.length) return <EmptyCart />
  if (!data) return <PageState error={error} onRetry={reload} />

  const lines = visibleLines(data.lines, items)

  return (
    <>
      <div className={`container ${styles.page}`}>
        <h1>Your cart <span className={styles.count}>({count})</span></h1>
        <div className={styles.layout} aria-busy={stale}>
          <div>
            <ul className={styles.lines}>
              {lines.map((line) => <CartLine key={line.variant_id} line={line} currency={data.currency} />)}
            </ul>
            <Link to="/shop" className={`label ${styles.back}`}><Icon name="arrowLeft" size={14} /> Continue shopping</Link>
          </div>
          <OrderSummary quote={data} busy={stale} />
        </div>
      </div>
      <StickyCheckout quote={data} busy={stale} />
    </>
  )
}
