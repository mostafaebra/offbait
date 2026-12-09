import { Link } from 'react-router'
import Icon from '../../../../shared/components/Icon/Icon'
import Wave from '../../../../shared/components/Wave/Wave'
import { TEXT } from '../../resources/texts'
import styles from './Story.module.css'

export default function Story() {
  return (
    <>
      <Wave color="salt" />
      <section className={styles.band}>
        <div className={`container ${styles.story}`}>
          <div className={styles.copy}>
            <p className="label">The story</p>
            <h2>{TEXT.storyTitle}</h2>
            <p>{TEXT.story}</p>
            <Link to="/about" className="label">Our story <Icon name="arrowRight" size={14} /></Link>
          </div>
          <img src="/images/brand/cat-side.webp" alt="" width="110" height="180" loading="lazy" />
        </div>
      </section>
    </>
  )
}
