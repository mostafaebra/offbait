import { useState } from 'react'
import { toApiError } from '../api/errors'

/** Form values + submit state. Server field errors land next to their fields. */
export function useForm(initial, onSubmit) {
  const [values, setValues] = useState(initial)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const field = (name) => ({
    name,
    value: values[name],
    error: error?.fields?.[name],
    onChange: (event) => {
      const { type, checked, value } = event.target
      setValues((v) => ({ ...v, [name]: type === 'checkbox' ? checked : value }))
    },
  })

  const submit = async (event) => {
    event?.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      await onSubmit(values)
    } catch (caught) {
      setError(toApiError(caught))
    } finally {
      setBusy(false)
    }
  }

  return { values, setValues, field, submit, busy, error, setError }
}
