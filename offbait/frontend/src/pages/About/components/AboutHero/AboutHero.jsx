import Bubbles from '../../../../shared/components/Bubbles/Bubbles'
import Wave from '../../../../shared/components/Wave/Wave'
import styles from './AboutHero.module.css'

export default function AboutHero() {
  return (
    <>
      <div className={styles.hero}>
        <img src="/images/brand/logo.webp" alt="OFF BAIT" width="220" height="146" />
        <Bubbles />
      </div>
      <div className={styles.edge}><Wave color="beige" /></div>
    </>
  )
}
