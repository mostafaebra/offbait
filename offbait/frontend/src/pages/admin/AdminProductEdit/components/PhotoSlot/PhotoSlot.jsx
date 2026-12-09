import { useRef, useState } from 'react'
import { toApiError } from '../../../../../shared/api/errors'
import Icon from '../../../../../shared/components/Icon/Icon'
import ProductImage from '../../../../../shared/components/ProductImage/ProductImage'
import { removePhoto, uploadPhoto } from '../../resources/api'
import { preparePhoto } from '../../resources/photo'
import styles from './PhotoSlot.module.css'

const TITLES = { front: 'Front photo', back: 'Back photo (optional)' }

export default function PhotoSlot({ color, view, onChange, onError }) {
  const input = useRef(null)
  const [busy, setBusy] = useState(null)
  const image = color[`image_${view}`]
  const choose = () => input.current.click()
  const run = async (name, action) => {
    setBusy(name)
    onError(null)
    try {
      await action()
    } catch (caught) {
      onError(toApiError(caught))
    } finally {
      setBusy(null)
    }
  }

  const upload = (event) => {
    const file = event.target.files[0]
    event.target.value = '' // so picking the same file again still counts
    if (!file) return
    run('upload', async () => {
      const reply = await uploadPhoto(color.id, view, await preparePhoto(file))
      onChange(reply.product)
    })
  }
  const remove = () => {
    if (!window.confirm(`Remove the ${view} photo of “${color.color_name}”?`)) return
    run('remove', async () => onChange((await removePhoto(color.id, view)).product))
  }

  return (
    <div className={styles.slot}>
      <p className={styles.title}>{TITLES[view]}</p>
      {image ? <ProductImage key={image} base={image} alt={`${color.color_name}, ${view}`} sizes="220px" /> : (
        <button type="button" className={styles.empty} onClick={choose} disabled={Boolean(busy)}>
          <Icon name="plus" /> Add {view} photo
        </button>
      )}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={upload}
        data-testid={`photo-${view}`} />
      {image && !busy && (
        <div className={styles.actions}>
          <button type="button" className="textLink" onClick={choose}>Replace</button>
          <button type="button" className="textLink" onClick={remove}>Remove</button>
        </div>
      )}
      {busy && <p className={styles.busy} role="status">{busy === 'upload' ? 'Uploading…' : 'Removing…'}</p>}
    </div>
  )
}
