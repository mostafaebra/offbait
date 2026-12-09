import ErrorAlert from '../ErrorAlert/ErrorAlert'
import styles from './PageState.module.css'

/** Loading and failure states for a whole page or section. */
export default function PageState({ error, onRetry }) {
  return (
    <div className={`container narrow ${styles.state}`}>
      {error ? <ErrorAlert error={error} onRetry={onRetry} /> : (
        <div className={styles.loader} role="status"><span className="visuallyHidden">Loading</span></div>
      )}
    </div>
  )
}
