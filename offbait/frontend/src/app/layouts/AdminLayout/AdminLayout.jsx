import { Suspense, useCallback, useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, ScrollRestoration, useLocation, useNavigate } from 'react-router'
import { ADMIN_SESSION_EXPIRED, post, request } from '../../../shared/api/client'
import { toApiError } from '../../../shared/api/errors'
import ErrorAlert from '../../../shared/components/ErrorAlert/ErrorAlert'
import ErrorBoundary from '../../../shared/components/ErrorBoundary/ErrorBoundary'
import PageState from '../../../shared/components/PageState/PageState'
import styles from './AdminLayout.module.css'

const TABS = [['/admin', 'Products'], ['/admin/orders', 'Orders'], ['/admin/messages', 'Messages']]

/** Guard + frame of the admin. The server checks every admin request too; this only picks the screen. */
export default function AdminLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const [state, setState] = useState({ admin: null, error: null, signedOut: false })
  const [signOutError, setSignOutError] = useState(null)

  const check = useCallback(() => {
    setState({ admin: null, error: null, signedOut: false })
    request('/api/admin/auth/me').then(
      ({ admin }) => setState({ admin, error: null, signedOut: false }),
      (error) => setState({ admin: null, error: toApiError(error), signedOut: error.code === 'ADMIN_AUTH_REQUIRED' }),
    )
  }, [])

  useEffect(() => {
    check()
    const expired = () => setState({ admin: null, error: null, signedOut: true })
    window.addEventListener(ADMIN_SESSION_EXPIRED, expired)
    return () => window.removeEventListener(ADMIN_SESSION_EXPIRED, expired)
  }, [check])

  useEffect(() => { document.title = 'Admin · OFF BAIT' }, [location.pathname])

  const signOut = async () => {
    setSignOutError(null)
    try {
      await post('/api/admin/auth/logout')
      navigate('/admin/login', { replace: true })
    } catch (error) {
      setSignOutError(toApiError(error))
    }
  }

  if (state.signedOut) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }
  if (!state.admin) return <PageState error={state.error} onRetry={check} />

  return (
    <>
      <header className={styles.header}>
        <div className={`container ${styles.bar}`}>
          <Link to="/admin" className={styles.brand}>OFF BAIT <span>Admin</span></Link>
          <Link to="/" className={styles.link}>View store</Link>
          <button type="button" className={styles.link} onClick={signOut}>Sign out</button>
        </div>
        <nav className={`container ${styles.tabs}`} aria-label="Admin">
          {TABS.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/admin'}
              className={({ isActive }) => (isActive || (to === '/admin' && location.pathname.startsWith('/admin/products')) ? styles.active : undefined)}>
              {label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className={`container ${styles.content}`}>
        <ErrorAlert error={signOutError} />
        <ErrorBoundary key={location.pathname}>
          <Suspense fallback={<PageState />}><Outlet /></Suspense>
        </ErrorBoundary>
      </main>
      <ScrollRestoration />
    </>
  )
}
