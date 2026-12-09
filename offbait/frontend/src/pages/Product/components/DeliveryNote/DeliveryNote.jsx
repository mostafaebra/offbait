import { Link } from 'react-router'
import Icon from '../../../../shared/components/Icon/Icon'
import { STORE } from '../../../../shared/config/store'
import styles from './DeliveryNote.module.css'

export default function DeliveryNote() {
  return (
    <aside className={styles.note}>
      <Icon name="truck" size={20} />
      <div>
        <p><strong>Delivery</strong></p>
        <p>{STORE.deliveryNote}</p>
        <Link className="textLink" to="/shipping-returns">Shipping &amp; returns</Link>
      </div>
    </aside>
  )
}
