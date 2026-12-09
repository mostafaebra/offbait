import Bubbles from '../../../../shared/components/Bubbles/Bubbles'
import Button from '../../../../shared/components/Button/Button'
import ProductImage from '../../../../shared/components/ProductImage/ProductImage'
import { listProducts } from '../../../../shared/api/catalog'
import { useAsync } from '../../../../shared/hooks/useAsync'
import { heroPhotos } from '../../resources/hero'
import { TEXT } from '../../resources/texts'
import styles from './Hero.module.css'

export default function Hero() {
  // Same request as the collection below it (cached), so the hero shows what's really in the store.
  const { data } = useAsync(() => listProducts({ page_size: 4 }), 'featured')
  const photos = data ? heroPhotos(data.items) : []
  return (
    <section className={`container ${styles.hero}`}>
      <div className={styles.copy}>
        <p className="label">{TEXT.kicker}</p>
        <h1 className={styles.title}>{TEXT.title}</h1>
        <p>{TEXT.subtitle}</p>
        <Button to="/shop" arrow className={styles.cta}>Shop now</Button>
      </div>
      {/* The box keeps its size while loading, so nothing jumps when the photos arrive. */}
      <div className={styles.photos}>
        {photos.map(({ place, base, alt }) => (
          <div key={place} className={styles[place]}>
            <ProductImage base={base} alt={alt} sizes="(min-width: 900px) 22vw, 60vw" eager />
          </div>
        ))}
        <Bubbles className={styles.bubbles} />
      </div>
      <p className={`marker ${styles.marker}`}>{TEXT.marker}</p>
    </section>
  )
}
