import { useEffect, useRef } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useAuth } from '../../app/providers/AuthProvider'
import { useCart } from '../../app/providers/CartProvider'
import Button from '../../shared/components/Button/Button'
import ErrorAlert from '../../shared/components/ErrorAlert/ErrorAlert'
import PageState from '../../shared/components/PageState/PageState'
import { useForm } from '../../shared/hooks/useForm'
import { useQuote } from '../../shared/hooks/useQuote'
import { useTitle } from '../../shared/hooks/useTitle'
import CheckoutForm from './components/CheckoutForm/CheckoutForm'
import CheckoutSummary from './components/CheckoutSummary/CheckoutSummary'
import { checkoutKey, loadProfile, placeOrder } from './resources/api'
import styles from './CheckoutPage.module.css'

const EMPTY = { email: '', full_name: '', phone: '', street: '', city: '', country: 'Egypt', notes: '', save_address: false }

export default function CheckoutPage() {
  useTitle('Checkout')
  const { user } = useAuth()
  const { items, clear } = useCart()
  const quote = useQuote()
  const navigate = useNavigate()
  const done = useRef(false)

  const form = useForm(EMPTY, async (values) => {
    let order
    try {
      order = await placeOrder({
        ...values, items, idempotency_key: checkoutKey(quote.cartKey), expected_total: quote.data.total,
      })
    } catch (error) {
      if (error.code === 'PRICE_CHANGED') quote.reload() // show the new total next to the explanation
      throw error
    }
    done.current = true
    navigate('/order-confirmed', { replace: true, state: { order } })
    clear()
  })

  // Pre-fill for signed-in customers, without overwriting anything already typed.
  const { setValues } = form
  useEffect(() => {
    if (!user) return
    setValues((v) => ({ ...v, email: v.email || user.email }))
    loadProfile().then(({ addresses }) => {
      const saved = addresses.find((a) => a.is_default)
      if (!saved) return
      setValues((v) => (v.street ? v : {
        ...v, full_name: saved.full_name, phone: saved.phone, street: saved.street, city: saved.city, country: saved.country,
      }))
    }).catch(() => { /* pre-filling is optional */ })
  }, [user, setValues])

  if (!items.length && !done.current) return <Navigate to="/cart" replace />
  if (!quote.data) return <PageState error={quote.error} onRetry={quote.reload} />

  return (
    <form className={`container ${styles.page}`} onSubmit={form.submit} noValidate>
      <h1>Checkout</h1>
      <div className={styles.layout}>
        <CheckoutForm field={form.field} signedIn={Boolean(user)} />
        <aside className={`card stack ${styles.side}`}>
          <CheckoutSummary quote={quote.data} />
          <ErrorAlert error={form.error ?? quote.data.blocker} />
          <Button type="submit" icon="lock" loading={form.busy} loadingText="Placing your order…"
            disabled={!quote.data.can_checkout || quote.stale}>Place order</Button>
          <Button to="/cart" variant="secondary">Back to cart</Button>
        </aside>
      </div>
    </form>
  )
}
