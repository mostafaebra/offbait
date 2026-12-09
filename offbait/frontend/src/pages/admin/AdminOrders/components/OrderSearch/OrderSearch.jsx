import { useState } from 'react'
import Button from '../../../../../shared/components/Button/Button'
import styles from './OrderSearch.module.css'

export default function OrderSearch({ initial, onSearch }) {
  const [text, setText] = useState(initial)
  return (
    <form className={styles.search} role="search" onSubmit={(e) => { e.preventDefault(); onSearch(text.trim()) }}>
      <input type="search" aria-label="Search orders" placeholder="Order number, name, phone or email" maxLength={60}
        value={text} onChange={(e) => { setText(e.target.value); if (!e.target.value && initial) onSearch('') }} />
      <Button type="submit" variant="secondary" icon="search">Search</Button>
    </form>
  )
}
