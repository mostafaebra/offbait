import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { post, request, SESSION_EXPIRED } from '../../shared/api/client'
import { toApiError } from '../../shared/api/errors'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export default function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, ready: false, error: null })

  const refresh = useCallback(async () => {
    setState((s) => ({ ...s, ready: false, error: null }))
    try {
      const { user } = await request('/api/auth/me')
      setState({ user, ready: true, error: null })
    } catch (error) {
      // Public pages keep working; protected pages show this error.
      setState({ user: null, ready: true, error: toApiError(error) })
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  // Any request that finds the session gone signs the page out too (protected pages then redirect).
  useEffect(() => {
    const expired = () => setState({ user: null, ready: true, error: null })
    window.addEventListener(SESSION_EXPIRED, expired)
    return () => window.removeEventListener(SESSION_EXPIRED, expired)
  }, [])

  const setUser = useCallback((user) => setState({ user, ready: true, error: null }), [])
  const signOut = useCallback(async () => {
    await post('/api/auth/logout') // throws if it failed, so the caller can say why
    window.location.assign('/') // a full reload also drops everything held in memory
  }, [])

  return <AuthContext.Provider value={{ ...state, refresh, setUser, signOut }}>{children}</AuthContext.Provider>
}
