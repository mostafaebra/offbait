import { useState } from 'react'
import { toApiError } from '../api/errors'

/** For buttons that change something: which one is busy, and what went wrong. */
export function useAction() {
  const [busy, setBusy] = useState(null)
  const [error, setError] = useState(null)

  const run = async (name, action) => {
    if (busy) return
    setBusy(name)
    setError(null)
    try {
      await action()
    } catch (caught) {
      setError(toApiError(caught))
    } finally {
      setBusy(null)
    }
  }

  return { busy, error, run }
}
