import Icon from '../../../../shared/components/Icon/Icon'
import TextField from '../../../../shared/components/TextField/TextField'
import styles from './CheckoutForm.module.css'

export default function CheckoutForm({ field, signedIn }) {
  return (
    <div className="stack">
      <section className="card stack">
        <h3>Contact</h3>
        <TextField label="Email address" type="email" autoComplete="email" required maxLength={254} {...field('email')} />
      </section>
      <section className="card stack">
        <h3>Delivery</h3>
        <TextField label="Full name" autoComplete="name" required maxLength={120} {...field('full_name')} />
        <TextField label="Phone" type="tel" autoComplete="tel" required maxLength={20} {...field('phone')} />
        <TextField label="Street address" autoComplete="street-address" required maxLength={200} {...field('street')} />
        <div className={styles.two}>
          <TextField label="City" autoComplete="address-level2" required maxLength={120} {...field('city')} />
          <TextField label="Country" autoComplete="country-name" required maxLength={120} {...field('country')} />
        </div>
        <TextField label="Order notes (optional)" multiline maxLength={500} {...field('notes')} />
        {signedIn && (
          <label className={styles.check}>
            <input type="checkbox" name="save_address" checked={field('save_address').value} onChange={field('save_address').onChange} />
            Save this address to my account
          </label>
        )}
      </section>
      <section className="card stack">
        <h3>Payment</h3>
        <p className={styles.method}><Icon name="check" size={18} /> <strong>Cash on delivery</strong></p>
        <p className="muted">Pay when your order arrives. No card details are needed.</p>
      </section>
    </div>
  )
}
