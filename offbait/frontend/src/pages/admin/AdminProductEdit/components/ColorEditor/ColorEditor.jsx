import { useState } from 'react'
import Button from '../../../../../shared/components/Button/Button'
import ErrorAlert from '../../../../../shared/components/ErrorAlert/ErrorAlert'
import Icon from '../../../../../shared/components/Icon/Icon'
import TextField from '../../../../../shared/components/TextField/TextField'
import { useAction } from '../../../../../shared/hooks/useAction'
import { useForm } from '../../../../../shared/hooks/useForm'
import { deleteColor, saveColor } from '../../resources/api'
import { colorPayload, colorValues } from '../../resources/form'
import PhotoPair from '../PhotoPair/PhotoPair'
import SizeFields from '../SizeFields/SizeFields'
import styles from './ColorEditor.module.css'

/** One color of a product: its photos, name, sizes and stock. Without `color` it creates one. */
export default function ColorEditor({ productId, color, onChange, onCancel }) {
  const [initial, setInitial] = useState(() => colorValues(color))
  const [saved, setSaved] = useState(false)
  const removal = useAction()
  const form = useForm(initial, async (values) => {
    setSaved(false)
    const { product } = await saveColor(colorPayload(values, productId, color?.id))
    if (color) {
      const fresh = colorValues(product.colors.find((c) => c.id === color.id))
      form.setValues(fresh)
      setInitial(fresh)
      setSaved(true)
    }
    onChange(product)
  })
  const dirty = JSON.stringify(form.values) !== JSON.stringify(initial)
  const fields = form.error?.fields ?? {}
  const set = (changes) => form.setValues({ ...form.values, ...changes })

  const remove = () => {
    if (!window.confirm(`Delete the color “${color.color_name}” with its photos and stock?`)) return
    removal.run('delete', async () => onChange((await deleteColor(color.id)).product))
  }

  return (
    <section className="card stack" aria-label={color ? color.color_name : 'New color'}>
      <h3 className={styles.title}>
        <span className={styles.swatch} style={{ background: form.values.color_hex }} />
        {color ? color.color_name : 'New color'}
      </h3>
      {color ? (
        <PhotoPair color={color} onChange={onChange} />
      ) : <p className="muted">Save the color first, then you can upload its photos.</p>}

      <form className="stack" onSubmit={form.submit} noValidate>
        <div className={styles.nameRow}>
          <TextField label="Color name" maxLength={60} placeholder="Off Black" {...form.field('color_name')} />
          <label className={styles.picker}>
            <span className="label">Shade</span>
            <input type="color" value={form.values.color_hex} onChange={(e) => set({ color_hex: e.target.value })} />
          </label>
        </div>
        <label className={styles.check}>
          <input type="checkbox" name="is_new" checked={form.values.is_new} onChange={form.field('is_new').onChange} />
          Show a “New” badge
        </label>
        <SizeFields sizes={form.values.sizes} saved={color?.sizes ?? []} errors={fields} onChange={(sizes) => set({ sizes })} />
        <ErrorAlert error={form.error} />
        <ErrorAlert error={removal.error} />
        <div className={styles.actions}>
          <Button type="submit" loading={form.busy} loadingText="Saving…">{color ? 'Save color' : 'Add color'}</Button>
          {color && (
            <button type="button" className={styles.delete} onClick={remove} disabled={Boolean(removal.busy)}>
              <Icon name="trash" size={16} /> Delete color
            </button>
          )}
          {!color && onCancel && <button type="button" className="textLink" onClick={onCancel}>Cancel</button>}
        </div>
        <p className={styles.state} role="status">
          {color && dirty && 'You have changes that aren’t saved yet.'}
          {!dirty && saved && 'Saved.'}
        </p>
      </form>
    </section>
  )
}
