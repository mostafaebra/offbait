import { Link, NavLink } from 'react-router'
import { useAuth } from '../../../app/providers/AuthProvider'
import { useCart } from '../../../app/providers/CartProvider'
import { useOverlays } from '../../../app/providers/OverlayProvider'
import Icon from '../Icon/Icon'
import styles from './Header.module.css'

export default function Header() {
  const { count } = useCart()
  const { user } = useAuth()
  const { openMenu, openSearch } = useOverlays()
  return (
    <header className={styles.header}>
      <div className={`container ${styles.bar}`}>
        <button type="button" className={`${styles.icon} ${styles.menu}`} onClick={openMenu} aria-label="Open menu"><Icon name="menu" /></button>
        <Link to="/" className={styles.logo}><img src="/images/brand/logo-small.webp" alt="OFF BAIT home" width="72" height="48" /></Link>
        <nav className={styles.nav} aria-label="Main">
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact">Contact</NavLink>
        </nav>
        <button type="button" className={`${styles.icon} ${styles.search}`} onClick={openSearch} aria-label="Search"><Icon name="search" /></button>
        <Link to="/account" className={`${styles.icon} ${styles.account}`} aria-label={user ? 'My account' : 'Sign in'}>
          <Icon name="account" />
          {user && <span className={styles.dot} />}
        </Link>
        <Link to="/cart" className={`${styles.icon} ${styles.cart}`} aria-label={`Cart, ${count} items`}>
          <Icon name="bag" />
          {count > 0 && <span className={styles.count}>{count}</span>}
        </Link>
      </div>
    </header>
  )
}
