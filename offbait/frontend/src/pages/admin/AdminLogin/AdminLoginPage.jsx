import { Link, useLocation, useNavigate } from 'react-router'
import { useTitle } from '../../../shared/hooks/useTitle'
import LoginForm from './components/LoginForm/LoginForm'
import styles from './AdminLoginPage.module.css'

export default function AdminLoginPage() {
  useTitle('Admin sign in')
  const navigate = useNavigate()
  const from = useLocation().state?.from
  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <img className={styles.logo} src="/images/brand/logo.webp" alt="OFF BAIT" width="110" height="73" />
        <LoginForm onSignedIn={() => navigate(from?.startsWith('/admin') ? from : '/admin', { replace: true })} />
        <Link to="/" className="textLink">Back to the store</Link>
      </div>
    </main>
  )
}
