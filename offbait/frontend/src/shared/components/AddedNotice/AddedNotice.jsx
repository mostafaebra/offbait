import { Link } from 'react-router'
import Icon from '../Icon/Icon'
import styles from './AddedNotice.module.css'

export default function AddedNotice({ onNavigate }) {
  return (
    <div className={styles.notice} role="status">
      <Icon name="check" size={18} /><span>Added to your cart.</span>
      <Link to="/cart" onClick={onNavigate}>View cart</Link>
    </div>
  )
}
