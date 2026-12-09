import BrandValues from '../../shared/components/BrandValues/BrandValues'
import Button from '../../shared/components/Button/Button'
import { useTitle } from '../../shared/hooks/useTitle'
import AboutHero from './components/AboutHero/AboutHero'
import { TEXT } from './resources/texts'
import styles from './AboutPage.module.css'

export default function AboutPage() {
  useTitle('About')
  return (
    <>
      <AboutHero />
      <div className={`container narrow stack ${styles.content}`}>
        <p className="label">About OFF BAIT</p>
        <h1>More than streetwear.</h1>
        <p><strong>{TEXT.lead}</strong></p>
        {TEXT.paragraphs.map((p) => <p key={p}>{p}</p>)}
        <div className={styles.row}>
          <p className={`marker ${styles.marker}`}>{TEXT.marker}</p>
          <img src="/images/brand/cat-side.webp" alt="" width="74" height="120" />
        </div>
        <Button to="/shop" arrow>Shop the collection</Button>
      </div>
      <div className={styles.values}><BrandValues /></div>
    </>
  )
}
