import { useState } from 'react'
import Button from '../../../../shared/components/Button/Button'
import ErrorAlert from '../../../../shared/components/ErrorAlert/ErrorAlert'
import TextField from '../../../../shared/components/TextField/TextField'
import { useForm } from '../../../../shared/hooks/useForm'
import { sendMessage } from '../../resources/api'

const EMPTY = { full_name: '', email: '', subject: '', message: '' }

export default function ContactForm() {
  const [sent, setSent] = useState(false)
  const form = useForm(EMPTY, async (values) => {
    await sendMessage(values)
    setSent(true)
    form.setValues(EMPTY)
  })
  return (
    <form className="card stack" onSubmit={form.submit} noValidate>
      <TextField label="Full name" autoComplete="name" maxLength={120} {...form.field('full_name')} />
      <TextField label="Email" type="email" autoComplete="email" maxLength={254} {...form.field('email')} />
      <TextField label="Subject" maxLength={200} {...form.field('subject')} />
      <TextField label="Message" multiline maxLength={4000} {...form.field('message')} />
      <ErrorAlert error={form.error} />
      <Button type="submit" arrow loading={form.busy} loadingText="Sending…">Send message</Button>
      {sent && <p role="status"><strong>Message received.</strong> We’ll reply by email.</p>}
    </form>
  )
}
