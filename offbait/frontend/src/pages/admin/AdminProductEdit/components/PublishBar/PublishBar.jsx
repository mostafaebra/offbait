import { Link } from 'react-router'
import Button from '../../../../../shared/components/Button/Button'
import ErrorAlert from '../../../../../shared/components/ErrorAlert/ErrorAlert'
import Icon from '../../../../../shared/components/Icon/Icon'
import { useAction } from '../../../../../shared/hooks/useAction'
import { deleteProduct, publishProduct } from '../../resources/api'
import styles from './PublishBar.module.css'

export default function PublishBar({ product, onChange, onDeleted }) {
  const { busy, error, run } = useAction()
  const toggle = () => run('publish', async () => {
    const reply = await publishProduct(product.id, !product.is_published)
    onChange(reply.product)
  })
  const remove = () => {
    if (!window.confirm(`Delete “${product.name}” with its colors and photos? This can't be undone.`)) return
    run('delete', async () => {
      await deleteProduct(product.id)
      onDeleted()
    })
  }

  return (
    <section className="card stack" aria-label="Visibility">
      <p className={`${styles.status} ${product.is_live ? styles.live : ''}`} role="status">
        <Icon name={product.is_live ? 'check' : 'alert'} size={18} /> {product.status_note}
      </p>
      <div className={styles.actions}>
        <Button variant={product.is_published ? 'secondary' : 'primary'} onClick={toggle} loading={busy === 'publish'}>
          {product.is_published ? 'Hide from store' : 'Publish'}
        </Button>
        {product.is_live && <Link to={`/products/${product.slug}`} target="_blank" className="textLink">View on store</Link>}
        <button type="button" className={styles.delete} onClick={remove} disabled={Boolean(busy)}>
          <Icon name="trash" size={16} /> {busy === 'delete' ? 'Deleting…' : 'Delete product'}
        </button>
      </div>
      <ErrorAlert error={error} />
    </section>
  )
}
