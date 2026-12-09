import Button from '../Button/Button'
import Icon from '../Icon/Icon'
import styles from './ErrorAlert.module.css'

/** Shows what happened, why, and what to do. `error` is an ApiError or {message, reason, action}. */
export default function ErrorAlert({ error, onRetry }) {
  if (!error) return null
  return (
    <div className={styles.alert} role="alert">
      <Icon name="alert" size={20} />
      <div className={styles.body}>
        <p className={styles.message}>{error.message}</p>
        {error.reason && <p><strong>Why:</strong> {error.reason}</p>}
        {error.action && <p><strong>What to do:</strong> {error.action}</p>}
        {error.requestId && error.status >= 500 && <p className={styles.ref}>Request ID: {error.requestId}</p>}
        {onRetry && <Button variant="secondary" onClick={onRetry}>Try again</Button>}
      </div>
    </div>
  )
}
