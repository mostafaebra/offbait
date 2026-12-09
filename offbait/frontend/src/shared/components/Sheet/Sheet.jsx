import { useEffect, useRef } from 'react'
import Icon from '../Icon/Icon'
import styles from './Sheet.module.css'

/** Drawer / bottom sheet on the native <dialog>: focus trap, Escape and focus return come built in. */
export default function Sheet({ side = 'bottom', title, header, onClose, children, footer }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog ref={ref} className={`${styles.sheet} ${styles[side]}`} aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => e.target === ref.current && onClose()}>
      <div className={styles.panel}>
        {header !== null && (
          <div className={styles.header}>
            {header ?? <h3>{title}</h3>}
            <button type="button" className={styles.close} onClick={onClose} aria-label="Close"><Icon name="close" /></button>
          </div>
        )}
        <div className={styles.body}>{children}</div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </dialog>
  )
}
