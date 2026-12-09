import Button from '../../../../../shared/components/Button/Button'
import ErrorAlert from '../../../../../shared/components/ErrorAlert/ErrorAlert'
import { useAction } from '../../../../../shared/hooks/useAction'
import { changeOrder } from '../../resources/api'
import styles from './OrderActions.module.css'

export default function OrderActions({ order, onChange }) {
  const { busy, error, run } = useAction()
  if (order.fulfillment_status === 'cancelled') {
    return <p className="card">This order is cancelled. Its pieces went back into stock.</p>
  }
  const act = (action) => run(action, async () => onChange((await changeOrder(order.number, action)).order))
  const cancel = () => {
    if (window.confirm(`Cancel order #${order.number}? Its pieces go back into stock. This can't be undone.`)) act('cancel')
  }
  const sent = order.fulfillment_status === 'fulfilled'
  const paid = order.payment_status === 'paid'
  const button = (action, label, variant) => (
    <Button variant={variant} onClick={() => act(action)} loading={busy === action} disabled={Boolean(busy)}>{label}</Button>
  )

  return (
    <div className="stack">
      <div className={styles.actions}>
        {sent ? button('unfulfil', 'Mark as unfulfilled', 'secondary') : button('fulfil', 'Mark as fulfilled', 'primary')}
        {paid ? button('mark_unpaid', 'Mark as not paid', 'secondary') : button('mark_paid', 'Mark as paid', 'secondary')}
        <button type="button" className={styles.cancel} onClick={cancel} disabled={Boolean(busy)}>
          {busy === 'cancel' ? 'Cancelling…' : 'Cancel order'}
        </button>
      </div>
      <ErrorAlert error={error} />
    </div>
  )
}
