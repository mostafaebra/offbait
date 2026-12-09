import Button from '../../../../shared/components/Button/Button'
import ErrorAlert from '../../../../shared/components/ErrorAlert/ErrorAlert'
import Icon from '../../../../shared/components/Icon/Icon'
import TextField from '../../../../shared/components/TextField/TextField'
import { useForm } from '../../../../shared/hooks/useForm'
import { requestCode } from '../../resources/api'
import styles from './EmailStep.module.css'

export default function EmailStep({ initial, onSent }) {
  const form = useForm({ email: initial }, async ({ email }) => {
    await requestCode(email)
    onSent(email.trim())
  })
  return (
    <form className="stack" onSubmit={form.submit} noValidate>
      <h1>Welcome back.</h1>
      <p className="muted">Your next favorite piece is waiting.</p>
      <TextField label="Email address" type="email" autoComplete="email" placeholder="Enter your email address" maxLength={254} {...form.field('email')} />
      {/* Field errors already show under the field. */}
      {!form.error?.fields.email && <ErrorAlert error={form.error} />}
      <Button type="submit" loading={form.busy} loadingText="Sending your code…">Continue with email</Button>
      <p className={styles.note}><Icon name="lock" size={14} /> We email you a 6-digit code to sign in securely. No password needed.</p>
      <p className={`label ${styles.or}`}>or</p>
      <Button to="/" variant="secondary">Continue as guest</Button>
      <p className={styles.new}>New to OFF BAIT? Your account journey starts here.</p>
    </form>
  )
}
