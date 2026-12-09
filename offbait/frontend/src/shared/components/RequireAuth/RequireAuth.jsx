import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../../../app/providers/AuthProvider'
import PageState from '../PageState/PageState'

/** Convenience only: the real protection is on the server. */
export default function RequireAuth() {
  const { user, ready, error, refresh } = useAuth()
  const location = useLocation()
  if (!ready || error) return <PageState error={error} onRetry={refresh} />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}
