import styles from './DeliveryAddress.module.css'

export default function DeliveryAddress({ order }) {
  return (
    <section className="card">
      <p className="label">Delivery address</p>
      <address className={styles.address}>
        {order.full_name}<br />{order.street}<br />{order.city}, {order.country}<br />{order.phone}
      </address>
    </section>
  )
}
