import { Link } from 'react-router'
import { useAuth } from '../../../../app/providers/AuthProvider'
import Bubbles from '../../../../shared/components/Bubbles/Bubbles'
import Button from '../../../../shared/components/Button/Button'
import styles from './EmptyCart.module.css'

export default function EmptyCart() {
  const { user } = useAuth()
  return (
    <div className={`container narrow ${styles.empty}`}>
      <div className={styles.cat}>
        <img src="/images/brand/cat-front.webp" alt="" width="96" height="160" />
        <Bubbles className={styles.bubbles} />
      </div>
      <h1>Your hook is empty.</h1>
      <p>Looks like you haven’t caught anything yet.</p>
      <Button to="/shop" arrow>Explore the collection</Button>
      {!user && <Link to="/login" className="textLink">Have an account? Sign in</Link>}
    </div>
  )
}
