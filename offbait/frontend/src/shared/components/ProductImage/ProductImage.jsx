import styles from './ProductImage.module.css'

/** `base` is the path without size suffix. The browser downloads only the size it needs. */
export default function ProductImage({ base, alt, sizes = '(min-width: 768px) 25vw, 50vw', eager, className = '' }) {
  return (
    <img className={`${styles.image} ${className}`} src={`${base}-450.webp`}
      srcSet={`${base}-450.webp 450w, ${base}-900.webp 900w`} sizes={sizes} alt={alt}
      width="900" height="1125" loading={eager ? 'eager' : 'lazy'} decoding="async" />
  )
}
