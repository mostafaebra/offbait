import Bubbles from '../../shared/components/Bubbles/Bubbles'
import Wave from '../../shared/components/Wave/Wave'
import { useTitle } from '../../shared/hooks/useTitle'
import { writeJson } from '../../shared/lib/storage'
import WelcomeActions from './components/WelcomeActions/WelcomeActions'
import { TEXT } from './resources/texts'
import styles from './WelcomePage.module.css'

export default function WelcomePage() {
  useTitle('Welcome')
  const seen = () => writeJson('ob_welcomed', true)
  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <div className={styles.logo}>
          <img src="/images/brand/logo.webp" alt="OFF BAIT" width="240" height="160" />
          <Bubbles className={styles.bubbles} />
        </div>
        <h1>{TEXT.title}</h1>
        <p className="muted">{TEXT.subtitle}</p>
        <WelcomeActions onChoose={seen} />
      </div>
      <div className={styles.foot}>
        <img src="/images/brand/cat-front.webp" alt="" width="84" height="140" />
        <p className="marker">{TEXT.marker}</p>
      </div>
      <Wave color="navy" />
      <div className={styles.band} />
    </div>
  )
}
