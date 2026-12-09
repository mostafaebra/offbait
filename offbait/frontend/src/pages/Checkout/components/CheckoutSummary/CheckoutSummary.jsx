import ProductImage from '../../../../shared/components/ProductImage/ProductImage'
import SummaryRows from '../../../../shared/components/SummaryRows/SummaryRows'
import { money } from '../../../../shared/lib/format'
import { shippingText, totalText } from '../../../../shared/lib/totals'
import styles from './CheckoutSummary.module.css'

export default function CheckoutSummary({ quote }) {
  return (
    <div className="stack">
      <h3>Order summary</h3>
      <ul className={styles.items}>
        {quote.lines.map((l) => (
          <li key={l.variant_id}>
            <ProductImage base={l.image} alt="" sizes="48px" />
            <span><strong>{l.name}</strong><span className="muted">{l.color_name} / {l.size} × {l.quantity}</span></span>
            <strong>{money(l.line_total, quote.currency)}</strong>
          </li>
        ))}
      </ul>
      <SummaryRows total={totalText(quote.total, quote.currency)} rows={[
        ['Subtotal', quote.subtotal === null ? '[SUBTOTAL]' : money(quote.subtotal, quote.currency)],
        ['Shipping', shippingText(quote.shipping_fee, quote.currency)],
      ]} />
    </div>
  )
}
