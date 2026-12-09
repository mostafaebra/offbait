import { useState } from 'react'
import Button from '../../../../shared/components/Button/Button'
import ErrorAlert from '../../../../shared/components/ErrorAlert/ErrorAlert'
import TextField from '../../../../shared/components/TextField/TextField'
import { toApiError } from '../../../../shared/api/errors'
import { useForm } from '../../../../shared/hooks/useForm'
import { requestCode, verifyCode } from '../../resources/api'
import styles from './CodeStep.module.css'

export default function CodeStep({ email, onBack, onSignedIn }) {
  const form = useForm({ code: '' }, async ({ code }) => {
    const { user } = await verifyCode(email, code)
    onSignedIn(user)
  })
  const [resent, setResent] = useState(false)

  const resend = async () => {
    setResent(false)
    try {
      await requestCode(email)
      form.setError(null)
      setResent(true)
    } catch (caught) {
      form.setError(toApiError(caught))
    }
  }
  const field = form.field('code')

  return (
    <form className="stack" onSubmit={form.submit} noValidate>
      <h1>Check your email.</h1>
      <p className="muted">Enter the 6-digit code we sent to <strong>{email}</strong>.</p>
      <TextField label="6-digit code" inputMode="numeric" autoComplete="one-time-code" autoFocus maxLength={6} {...field}
        onChange={(e) => form.setValues({ code: e.target.value.replace(/\D/g, '') })} />
      {!form.error?.fields.code && <ErrorAlert error={form.error} />}
      <Button type="submit" loading={form.busy} loadingText="Checking…">Sign in</Button>
      {resent && <p role="status">A new code is on its way.</p>}
      <div className={styles.links}>
        <button type="button" className="textLink" onClick={resend}>Send a new code</button>
        <button type="button" className="textLink" onClick={onBack}>Use another email</button>
      </div>
    </form>
  )
}
