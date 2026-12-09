import { useEffect, useRef } from 'react'
import Icon from '../../../../shared/components/Icon/Icon'
import ProductImage from '../../../../shared/components/ProductImage/ProductImage'
import styles from './Gallery.module.css'

/** Switch views with the buttons, thumbnails, a swipe, or the ← → keys. */
export default function Gallery({ name, colorway, view, onView }) {
  const startX = useRef(null)
  const views = colorway.image_back ? ['front', 'back'] : ['front']
  const both = views.length > 1
  const shown = views.includes(view) ? view : 'front'
  const flip = () => both && onView(shown === 'front' ? 'back' : 'front')
  const image = (v) => (v === 'front' ? colorway.image_front : colorway.image_back)

  useEffect(() => {
    const onKey = (event) => {
      const typing = event.target.closest('input, textarea, select, dialog')
      if (!typing && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) flip()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className={styles.gallery}>
      {both && (
        <div className={styles.toggle} role="group" aria-label="View">
          {views.map((v) => <button key={v} type="button" aria-pressed={shown === v} onClick={() => onView(v)}>{v === 'front' ? 'Front' : 'Back'}</button>)}
        </div>
      )}
      <div className={styles.stage}
        onTouchStart={(e) => { startX.current = e.touches[0].clientX }}
        onTouchEnd={(e) => { if (Math.abs(e.changedTouches[0].clientX - startX.current) > 40) flip() }}>
        <ProductImage key={image(shown)} base={image(shown)} alt={`${name} in ${colorway.name}, ${shown}`}
          sizes="(min-width: 900px) 36vw, 100vw" eager className={styles.main} />
        {colorway.is_new && <span className={styles.badge}>New</span>}
        {both && (
          <>
            <button type="button" className={`${styles.arrow} ${styles.prev}`} onClick={flip} aria-label="Previous view"><Icon name="chevronLeft" /></button>
            <button type="button" className={`${styles.arrow} ${styles.next}`} onClick={flip} aria-label="Next view"><Icon name="chevronRight" /></button>
          </>
        )}
      </div>
      {both && (
        <>
          <div className={styles.thumbs}>
            {views.map((v) => (
              <button key={v} type="button" aria-label={`Show ${v}`} aria-pressed={shown === v} onClick={() => onView(v)}>
                <ProductImage base={image(v)} alt="" sizes="60px" />
              </button>
            ))}
          </div>
          <p className={styles.hint}>Swipe, use the arrows, or press ← → to switch views</p>
        </>
      )}
    </div>
  )
}
