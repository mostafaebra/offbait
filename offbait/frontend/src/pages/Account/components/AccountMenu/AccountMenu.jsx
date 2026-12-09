import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../../../app/providers/AuthProvider'
import { toApiError } from '../../../../shared/api/errors'
import ErrorAlert from '../../../../shared/components/ErrorAlert/ErrorAlert'
import Icon from '../../../../shared/components/Icon/Icon'
import styles from './AccountMenu.module.css'

export default function AccountMenu() {
  const { signOut } = useAuth()
  const [error, setError] = useState(null)

  const leave = async () => {
    setError(null)
    try {
      await signOut()
    } catch (caught) {
      setError(toApiError(caught))
    }
  }
  const row = (icon, text) => (
    <><Icon name={icon} size={18} /><span className="label">{text}</span><Icon name="chevronRight" size={16} /></>
  )
  return (
    <nav className={styles.menu} aria-label="Account">
      <Link to="/account/orders" className={styles.row}>{row('box', 'Orders')}</Link>
      <Link to="/account/profile" className={styles.row}>{row('account', 'Profile & addresses')}</Link>
      <button type="button" className={styles.row} onClick={leave}>{row('arrowRight', 'Sign out')}</button>
      <ErrorAlert error={error} />
    </nav>
  )
}
