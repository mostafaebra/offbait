import Button from '../../../../shared/components/Button/Button'
import styles from './WelcomeActions.module.css'

/** `onChoose` remembers that the visitor has seen the welcome screen. */
export default function WelcomeActions({ onChoose }) {
  return (
    <div className={styles.actions}>
      <Button to="/" onClick={onChoose} arrow>Start shopping</Button>
      <div className={styles.row}>
        <Button to="/login" onClick={onChoose} variant="secondary">Login</Button>
        <Button to="/" onClick={onChoose} variant="ghost">Skip</Button>
      </div>
    </div>
  )
}
