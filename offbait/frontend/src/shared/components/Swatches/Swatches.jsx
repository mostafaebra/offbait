import { Link } from 'react-router'
import { productUrl } from '../../lib/format'
import styles from './Swatches.module.css'

/** Large selectable swatches, or (with `productSlug`) small links used on cards. */
export default function Swatches({ colors, value, onChange, productSlug }) {
  const selected = colors.find((c) => c.slug === value)
  if (productSlug) {
    return (
      <div className={styles.small}>
        {colors.map((c) => (
          <Link key={c.slug} to={productUrl(productSlug, c.slug)} aria-label={c.name}
            className={`${styles.dot} ${c.slug === value ? styles.selected : ''}`}>
            <span style={{ background: c.hex }} />
          </Link>
        ))}
      </div>
    )
  }
  return (
    <fieldset className={styles.set}>
      <legend className="label">Color <span className={styles.name}>— {selected?.name}</span></legend>
      <div className={styles.row}>
        {colors.map((c) => (
          <button key={c.slug} type="button" aria-label={c.name} aria-pressed={c.slug === value}
            className={`${styles.swatch} ${c.slug === value ? styles.selected : ''}`} onClick={() => onChange(c.slug)}>
            <span style={{ background: c.hex }} />
          </button>
        ))}
      </div>
    </fieldset>
  )
}
