import { STORE } from '../../config/store'
import styles from './SocialLinks.module.css'

// Text marks on purpose: add the official icons from each platform's brand kit if you like.
const NETWORKS = [['Instagram', 'IG', 'instagramUrl'], ['TikTok', 'TT', 'tiktokUrl']]

export default function SocialLinks() {
  return (
    <div className={styles.row}>
      {NETWORKS.map(([name, short, key]) =>
        STORE[key] ? (
          <a key={name} href={STORE[key]} className={styles.circle} aria-label={name} target="_blank" rel="noreferrer">{short}</a>
        ) : (
          <span key={name} className={styles.circle} title={`${name} link not set yet`}>{short}</span>
        ),
      )}
    </div>
  )
}
