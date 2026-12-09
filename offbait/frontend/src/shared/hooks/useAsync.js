import { useCallback, useEffect, useState } from 'react'
import { toApiError } from '../api/errors'

/** Loads data when `key` changes. Old data stays visible while new data loads; stale replies are ignored. */
export function useAsync(load, key) {
  const [state, setState] = useState({ data: null, error: null, loading: true, key: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    setState((s) => ({ ...s, error: null, loading: true }))
    load().then(
      (data) => current && setState({ data, error: null, loading: false, key }),
      (error) => current && setState({ data: null, error: toApiError(error), loading: false, key }),
    )
    return () => {
      current = false
    }
    // `load` is a new function on every render; `key` says when its inputs really changed.
  }, [key, attempt])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  return { ...state, reload }
}
