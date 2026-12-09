import { useState } from 'react'
import ErrorAlert from '../../../../../shared/components/ErrorAlert/ErrorAlert'
import Icon from '../../../../../shared/components/Icon/Icon'
import PhotoSlot from '../PhotoSlot/PhotoSlot'
import styles from './PhotoPair.module.css'

/** A color's front and back photos, with one full-width place for what went wrong. */
export default function PhotoPair({ color, onChange }) {
  const [error, setError] = useState(null)
  return (
    <div className="stack">
      <div className={styles.photos}>
        <PhotoSlot color={color} view="front" onChange={onChange} onError={setError} />
        <PhotoSlot color={color} view="back" onChange={onChange} onError={setError} />
      </div>
      <ErrorAlert error={error} />
      {!color.image_front && (
        <p className={styles.warning}><Icon name="alert" size={16} /> Customers won’t see this color until it has a front photo.</p>
      )}
    </div>
  )
}
