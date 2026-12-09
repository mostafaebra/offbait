import { useState } from 'react'
import Button from '../../../../../shared/components/Button/Button'
import ErrorAlert from '../../../../../shared/components/ErrorAlert/ErrorAlert'
import TextField from '../../../../../shared/components/TextField/TextField'
import { useForm } from '../../../../../shared/hooks/useForm'
import { saveProduct } from '../../resources/api'
import { productPayload, productValues, sortSizes, westernDigits } from '../../resources/form'
import SizeChartFields from '../SizeChartFields/SizeChartFields'
import styles from './DetailsForm.module.css'

const same = (a, b) => JSON.stringify(productPayload(a)) === JSON.stringify(productPayload(b))

export default function DetailsForm({ product, categories, onSaved }) {
  const [initial, setInitial] = useState(() => productValues(product))
  const [saved, setSaved] = useState(false)
  const form = useForm(initial, async (values) => {
    setSaved(false)
    const { product: next } = await saveProduct(productPayload(values, product?.id))
    const fresh = productValues(next)
    form.setValues(fresh)
    setInitial(fresh)
    setSaved(true)
    onSaved(next)
  })
  const dirty = !same(form.values, initial)
  const fields = form.error?.fields ?? {}
  const detailsError = Object.entries(fields).find(([name]) => name.startsWith('details'))?.[1]
  const sizes = sortSizes([...new Set([
    ...(product?.colors ?? []).flatMap((color) => color.sizes.map((item) => item.size)),
    ...Object.keys(form.values.size_chart),
  ])])

  return (
    <form className="card stack" onSubmit={form.submit} noValidate>
      <h2>Details &amp; price</h2>
      <TextField label="Product name" maxLength={160} placeholder="Washed Long Sleeve Tee" {...form.field('name')} />
      <div className={styles.row}>
        <TextField label="Category" maxLength={60} list="categories" placeholder="Long sleeve tees" {...form.field('category')} />
        <datalist id="categories">{categories.map((name) => <option key={name} value={name} />)}</datalist>
        <TextField label="Price (EGP)" inputMode="decimal" maxLength={10} placeholder="Not set" {...form.field('price')}
          onChange={(e) => form.setValues({ ...form.values, price: westernDigits(e.target.value) })} />
      </div>
      <TextField label="Description" multiline rows={4} maxLength={2000} {...form.field('description')} />
      <TextField label="Product details (one point per line)" multiline rows={4} {...form.field('details')} error={detailsError} />
      <TextField label="Size & fit" multiline rows={2} maxLength={1000} {...form.field('size_fit')} />
      <TextField label="Care" multiline rows={2} maxLength={1000} {...form.field('care')} />
      <SizeChartFields sizes={sizes} chart={form.values.size_chart} errors={fields}
        onChange={(size_chart) => form.setValues({ ...form.values, size_chart })} />
      <ErrorAlert error={form.error} />
      <Button type="submit" loading={form.busy} loadingText="Saving…">{product ? 'Save details' : 'Create product'}</Button>
      <p className={styles.state} role="status">
        {product && dirty && 'You have changes that aren’t saved yet.'}
        {!dirty && saved && 'Saved.'}
      </p>
    </form>
  )
}
