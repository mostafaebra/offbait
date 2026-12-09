import Icon from '../Icon/Icon'
import styles from './BrandValues.module.css'

const VALUES = [['star', 'Premium quality'], ['fish', 'Designed to stand out'], ['bubbles', 'Made for different minds']]

export default function BrandValues() {
  return (
    <ul className={`container ${styles.list}`}>
      {VALUES.map(([icon, text]) => (
        <li key={icon} className={styles.item}>
          <span className={styles.circle}><Icon name={icon} size={20} /></span>
          <span className="label">{text}</span>
        </li>
      ))}
    </ul>
  )
}
