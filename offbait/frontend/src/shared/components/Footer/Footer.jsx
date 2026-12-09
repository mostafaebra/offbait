import { Link } from 'react-router'
import SocialLinks from '../SocialLinks/SocialLinks'
import Wave from '../Wave/Wave'
import styles from './Footer.module.css'

export default function Footer() {
  return (
    <>
      <Wave color="navy" />
      <footer className={styles.footer}>
        <div className={`container ${styles.grid}`}>
          <div className={styles.brand}>
            <img src="/images/brand/logo-small.webp" alt="OFF BAIT" width="84" height="56" loading="lazy" />
            <p className={`label ${styles.tagline}`}>Deep waters. Stronger minds.</p>
          </div>
          <nav className={styles.shop} aria-label="Shop">
            <p className={`label ${styles.title}`}>Shop</p>
            <Link to="/shop" className={styles.main}>
              <span className={styles.phoneOnly}>Shop</span><span className={styles.wideOnly}>The collection</span>
            </Link>
            <Link to="/size-guide" className={styles.wideOnly}>Size guide</Link>
          </nav>
          <nav className={styles.about} aria-label="OFF BAIT">
            <p className={`label ${styles.title}`}>OFF BAIT</p>
            <Link to="/about" className={styles.main}>About</Link>
            <Link to="/contact" className={styles.main}>Contact</Link>
            <Link to="/shipping-returns" className={styles.main}>Shipping &amp; Returns</Link>
          </nav>
          <nav className={styles.legal} aria-label="Legal">
            <p className={`label ${styles.title}`}>Legal</p>
            <Link to="/policies/privacy">Privacy Policy</Link>
            <Link to="/policies/terms">Terms of Service</Link>
            <Link to="/policies/refund">Refund Policy</Link>
          </nav>
          <div className={styles.social}><SocialLinks /></div>
          <p className={styles.copy}>© {new Date().getFullYear()} OFF BAIT · Same ocean. Different species.</p>
        </div>
      </footer>
    </>
  )
}
