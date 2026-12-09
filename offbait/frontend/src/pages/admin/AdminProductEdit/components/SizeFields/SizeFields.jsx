import { useState } from 'react'
import { addSize, SIZE_PRESETS, westernDigits } from '../../resources/form'
import styles from './SizeFields.module.css'

export default function SizeFields({ sizes, saved, errors, onChange }) {
  const [custom, setCustom] = useState('')
  const chosen = sizes.map((item) => item.size)
  const options = [...new Set([...SIZE_PRESETS, ...saved.map((item) => item.size), ...chosen])]
  const toggle = (size) => onChange(chosen.includes(size) ? sizes.filter((item) => item.size !== size) : addSize(sizes, size, saved))
  const addCustom = () => {
    const size = custom.trim().toUpperCase()
    if (size && !chosen.includes(size)) onChange(addSize(sizes, size, saved))
    setCustom('')
  }
  const setStock = (size, text) => {
    const stock = westernDigits(text).replace(/\D/g, '')
    onChange(sizes.map((item) => (item.size === size ? { ...item, stock } : item)))
  }
  const problem = Object.entries(errors).find(([name]) => name.startsWith('sizes'))?.[1]

  return (
    <fieldset className={styles.fieldset}>
      <legend className="label">Sizes and stock</legend>
      <div className={styles.chips}>
        {options.map((size) => (
          <button key={size} type="button" aria-pressed={chosen.includes(size)} onClick={() => toggle(size)}>{size}</button>
        ))}
      </div>
      <div className={styles.custom}>
        <input aria-label="Another size" placeholder="Other size" maxLength={8} value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustom() } }} />
        <button type="button" className="textLink" onClick={addCustom}>Add size</button>
      </div>
      {sizes.length > 0 && (
        <div className={styles.stocks}>
          {sizes.map((item, i) => (
            <label key={item.size}>
              <span>{item.size}</span>
              <input inputMode="numeric" maxLength={5} placeholder="—" value={item.stock}
                aria-label={`Stock for size ${item.size}`} aria-invalid={Boolean(errors[`sizes.${i}.stock`]) || undefined}
                onChange={(e) => setStock(item.size, e.target.value)} />
            </label>
          ))}
        </div>
      )}
      <p className={`muted ${styles.hint}`}>Type how many pieces you have. 0 means sold out. Empty means you don’t count it, so it never sells out.</p>
      {problem && <p className={styles.error}>{problem}</p>}
    </fieldset>
  )
}
