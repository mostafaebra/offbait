import styles from './CustomerCard.module.css'

export default function CustomerCard({ order }) {
  return (
    <section className="card stack">
      <div>
        <p className="label">Customer</p>
        <address className={styles.address}>
          <strong>{order.full_name}</strong><br />
          {order.street}<br />
          {order.city}, {order.country}
        </address>
      </div>
      <div className={styles.contact}>
        <a href={`tel:${order.phone.replace(/[^\d+]/g, '')}`} className="textLink">{order.phone}</a>
        <a href={`mailto:${encodeURIComponent(order.email).replace('%40', '@')}`} className="textLink">{order.email}</a>
        <span className="muted">{order.has_account ? 'Ordered while signed in' : 'Ordered as a guest'}</span>
      </div>
      {order.notes && (
        <div>
          <p className="label">Notes from the customer</p>
          <p className={styles.notes}>{order.notes}</p>
        </div>
      )}
    </section>
  )
}
