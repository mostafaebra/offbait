import Button from '../../../../../shared/components/Button/Button'
import ErrorAlert from '../../../../../shared/components/ErrorAlert/ErrorAlert'
import TextField from '../../../../../shared/components/TextField/TextField'
import { useForm } from '../../../../../shared/hooks/useForm'
import { signIn } from '../../resources/api'

export default function LoginForm({ onSignedIn }) {
  const form = useForm({ email: '', password: '' }, async ({ email, password }) => {
    await signIn(email, password)
    onSignedIn()
  })
  const hasFieldError = Object.keys(form.error?.fields ?? {}).length > 0
  return (
    <form className="stack" onSubmit={form.submit} noValidate>
      <h1>Store admin</h1>
      <TextField label="Email" type="email" autoComplete="username" maxLength={254} {...form.field('email')} />
      <TextField label="Password" type="password" autoComplete="current-password" maxLength={200} {...form.field('password')} />
      {!hasFieldError && <ErrorAlert error={form.error} />}
      <Button type="submit" icon="lock" loading={form.busy} loadingText="Signing in…">Sign in</Button>
    </form>
  )
}
