import { useId } from 'react'
import styles from './Wave.module.css'

const COLORS = { navy: styles.navy, salt: styles.salt, beige: styles.beige }

/** The wave edge between sections; `color` is the section it leads into. */
export default function Wave({ color = 'navy' }) {
  const id = useId()
  return (
    <svg className={`${styles.wave} ${COLORS[color]}`} width="100%" height="12" aria-hidden="true">
      <pattern id={id} width="48" height="12" patternUnits="userSpaceOnUse">
        <path d="M0 8C12 0 14 2 24 6s14 8 24 2v4H0z" fill="currentColor" />
      </pattern>
      <rect width="100%" height="12" fill={`url(#${id})`} />
    </svg>
  )
}
