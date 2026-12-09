import { Link, Navigate, useLocation } from 'react-router'
import { useAuth } from '../../app/providers/AuthProvider'
import Bubbles from '../../shared/components/Bubbles/Bubbles'
import Button from '../../shared/components/Button/Button'
import Icon from '../../shared/components/Icon/Icon'
import Wave from '../../shared/components/Wave/Wave'
import { useTitle } from '../../shared/hooks/useTitle'
import ConfirmationCard from './components/ConfirmationCard/ConfirmationCard'
import { TEXT } from './resources/texts'
import styles from './OrderConfirmationPage.module.css'

export default function OrderConfirmationPage() {
  useTitle('Order confirmed')
  const order = useLocation().state?.order
  const { user } = useAuth()
  if (!order) return <Navigate to="/" replace />

  return (
    <div className={styles.page}>
      <header className={styles.bar}><Link to="/"><img src="/images/brand/logo-small.webp" alt="OFF BAIT home" width="84" height="56" /></Link></header>
      <div className={`container narrow ${styles.content}`}>
        <div className={styles.cat}>
          <img src="/images/brand/cat-front.webp" alt="" width="64" height="107" />
          <Bubbles className={styles.bubbles} />
        </div>
        <p className={styles.pill}><Icon name="check" size={14} /> {TEXT.badge}</p>
        <h1>{TEXT.title}</h1>
        <p><strong>{TEXT.lead}</strong></p>
        <p className="muted">{TEXT.thanks}</p>
        <ConfirmationCard order={order} />
        {user ? <Button to={`/account/orders/${order.number}`} arrow className={styles.wide}>View order details</Button>
          : <Button to="/login" arrow className={styles.wide}>Sign in to track it</Button>}
        <Button to="/shop" variant="secondary" className={styles.wide}>Continue shopping</Button>
        <p className="marker" style={{ color: 'var(--purple)' }}>{TEXT.marker}</p>
      </div>
      <Wave color="navy" />
      <div className={styles.band} />
    </div>
  )
}
