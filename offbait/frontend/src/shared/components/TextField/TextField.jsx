import { useId } from 'react'
import Icon from '../Icon/Icon'
import styles from './TextField.module.css'

/** Error state = red border + icon + message, never colour alone. */
export default function TextField({ label, error, multiline, ...props }) {
  const id = useId()
  const Control = multiline ? 'textarea' : 'input'
  return (
    <div className={styles.field}>
      <label htmlFor={id} className="label">{label}</label>
      <Control id={id} className={styles.input} aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? `${id}-error` : undefined} rows={multiline ? 5 : undefined} {...props} />
      {error && (
        <p id={`${id}-error`} className={styles.error}>
          <Icon name="alert" size={16} /> {error}
        </p>
      )}
    </div>
  )
}
