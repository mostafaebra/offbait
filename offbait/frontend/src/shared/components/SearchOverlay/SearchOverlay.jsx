import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { listProducts } from '../../api/catalog'
import { useAsync } from '../../hooks/useAsync'
import { money, productUrl } from '../../lib/format'
import Icon from '../Icon/Icon'
import PageState from '../PageState/PageState'
import ProductImage from '../ProductImage/ProductImage'
import Sheet from '../Sheet/Sheet'
import styles from './SearchOverlay.module.css'

function Highlight({ text, term }) {
  const at = text.toLowerCase().indexOf(term.toLowerCase())
  if (!term || at < 0) return text
  return <>{text.slice(0, at)}<mark>{text.slice(at, at + term.length)}</mark>{text.slice(at + term.length)}</>
}

function Results({ term, onClose }) {
  const { data, error, loading, reload } = useAsync(() => listProducts({ q: term, page_size: 6 }), term)
  if (error) return <PageState error={error} onRetry={reload} />
  if (!data) return loading ? <PageState /> : null
  if (!data.total) {
    return (
      <div className={styles.empty}>
        <Icon name="fish" />
        <div>
          <p><strong>Nothing caught for “{term}”.</strong></p>
          <p>Check the spelling or try a shorter word.</p>
          <Link to="/shop" className="textLink" onClick={onClose}>Back to the collection</Link>
        </div>
      </div>
    )
  }
  return (
    <>
      <p className="label">Products</p>
      <ul className={styles.list}>
        {data.items.map((item) => (
          <li key={item.id}>
            <Link to={productUrl(item.product_slug, item.color_slug)} onClick={onClose} className={styles.result}>
              <ProductImage base={item.image_front} alt="" sizes="56px" />
              <span>
                <span className={styles.name}><Highlight text={item.name} term={term} /></span>
                <span className="muted">{item.color_name} · {money(item.price, data.currency)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link to={`/shop?q=${encodeURIComponent(term)}`} onClick={onClose} className={styles.all}>
        See all results for “{term}”
      </Link>
    </>
  )
}

export default function SearchOverlay({ onClose }) {
  const [text, setText] = useState('')
  const [term, setTerm] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const timer = setTimeout(() => setTerm(text.trim()), 250) // one request after typing pauses
    return () => clearTimeout(timer)
  }, [text])

  const submit = (event) => {
    event.preventDefault()
    if (!text.trim()) return
    onClose()
    navigate(`/shop?q=${encodeURIComponent(text.trim())}`)
  }

  return (
    <Sheet side="top" title="Search" header={null} onClose={onClose}>
      <form className={styles.bar} onSubmit={submit} role="search">
        <label className={styles.box}>
          <Icon name="search" size={18} />
          <span className="visuallyHidden">Search the collection</span>
          <input autoFocus value={text} maxLength={60} placeholder="Search the collection" onChange={(e) => setText(e.target.value)} />
          {text && <button type="button" onClick={() => setText('')} aria-label="Clear search"><Icon name="close" size={16} /></button>}
        </label>
        <button type="button" className={`label ${styles.cancel}`} onClick={onClose}>Cancel</button>
      </form>
      {term && <Results term={term} onClose={onClose} />}
    </Sheet>
  )
}
