import { Link } from 'react-router'

export default function DefaultAddress({ address }) {
  return (
    <section className="card stack">
      <p className="label">Default address</p>
      {address ? (
        <address style={{ fontStyle: 'normal' }}>
          {address.full_name}<br />{address.street}<br />{address.city}, {address.country}
        </address>
      ) : <p className="muted">No address saved yet.</p>}
      <Link to="/account/profile" className="textLink">Manage addresses</Link>
    </section>
  )
}
