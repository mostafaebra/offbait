import { NavLink } from 'react-router'
import Icon from '../Icon/Icon'
import Sheet from '../Sheet/Sheet'
import SocialLinks from '../SocialLinks/SocialLinks'
import styles from './MenuDrawer.module.css'

const LINKS = [['/', 'Home'], ['/shop', 'Shop'], ['/about', 'About'], ['/contact', 'Contact'], ['/account', 'Account']]

export default function MenuDrawer({ onClose, onSearch }) {
  return (
    <Sheet side="left" title="Menu" onClose={onClose}
      header={<img src="/images/brand/logo-small.webp" alt="OFF BAIT" width="72" height="48" />}>
      <div className={styles.content}>
        <nav aria-label="Main">
          {LINKS.map(([to, text]) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={onClose} className={styles.link}>{text}</NavLink>
          ))}
        </nav>
        <button type="button" className={styles.search} onClick={onSearch}>
          <Icon name="search" size={18} /> Search the collection
        </button>
        <div className={styles.bottom}>
          <SocialLinks />
          <p className={`marker ${styles.slogan}`}>Same ocean. Different species.</p>
        </div>
      </div>
    </Sheet>
  )
}
