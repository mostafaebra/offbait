import { useState } from 'react'
import { useAuth } from '../../../../app/providers/AuthProvider'
import Button from '../../../../shared/components/Button/Button'
import ErrorAlert from '../../../../shared/components/ErrorAlert/ErrorAlert'
import TextField from '../../../../shared/components/TextField/TextField'
import { useForm } from '../../../../shared/hooks/useForm'
import { saveName } from '../../resources/api'

export default function NameForm({ user }) {
  const { setUser } = useAuth()
  const [saved, setSaved] = useState(false)
  const form = useForm({ first_name: user.first_name }, async ({ first_name }) => {
    setSaved(false)
    const profile = await saveName(first_name)
    setUser(profile.user)
    setSaved(true)
  })
  return (
    <form className="card stack" onSubmit={form.submit}>
      <TextField label="First name" autoComplete="given-name" maxLength={80} {...form.field('first_name')} />
      <p className="muted">{user.email}</p>
      <ErrorAlert error={form.error} />
      <Button type="submit" variant="secondary" loading={form.busy}>Save name</Button>
      {saved && <p role="status">Saved.</p>}
    </form>
  )
}
