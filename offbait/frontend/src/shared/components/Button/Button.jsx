import { Link } from 'react-router'
import Icon from '../Icon/Icon'
import styles from './Button.module.css'

export default function Button({ to, variant = 'primary', icon, arrow, loading, loadingText, children, className = '', ...rest }) {
  const classes = `${styles.button} ${styles[variant]} ${className}`
  const content = (
    <>
      {loading && <span className={styles.spinner} />}
      {!loading && icon && <Icon name={icon} size={18} />}
      {loading ? (loadingText ?? children) : children}
      {!loading && arrow && <Icon name="arrowRight" size={18} />}
    </>
  )
  if (to) return <Link to={to} className={classes} {...rest}>{content}</Link>
  return (
    <button type="button" {...rest} className={classes} disabled={rest.disabled || loading} aria-busy={loading || undefined}>
      {content}
    </button>
  )
}
