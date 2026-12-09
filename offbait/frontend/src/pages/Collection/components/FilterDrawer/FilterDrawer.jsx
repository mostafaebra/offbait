import { useState } from 'react'
import Accordion from '../../../../shared/components/Accordion/Accordion'
import Button from '../../../../shared/components/Button/Button'
import Sheet from '../../../../shared/components/Sheet/Sheet'
import SizePicker from '../../../../shared/components/SizePicker/SizePicker'
import TextField from '../../../../shared/components/TextField/TextField'
import { countFilters, emptySelection, toggle } from '../../resources/filters'
import styles from './FilterDrawer.module.css'

/** Choices are a draft until "Apply" is pressed. */
export default function FilterDrawer({ filters, facets, onApply, onClose }) {
  const [draft, setDraft] = useState(filters)
  const set = (key, value) => setDraft((d) => ({ ...d, [key]: value }))
  const digits = (value) => value.replace(/[^\d]/g, '').slice(0, 6) || null

  const check = (key, value, text, count, hex) => (
    <label key={value} className={styles.option}>
      <input type="checkbox" checked={draft[key].includes(value)} onChange={() => set(key, toggle(draft[key], value))} />
      {hex && <span className={styles.dot} style={{ background: hex }} />}
      {text}
      <span className={styles.count}>({count})</span>
    </label>
  )

  return (
    <Sheet side="right" title="Filter" onClose={onClose} footer={
      <>
        <Button variant="secondary" onClick={() => setDraft({ ...draft, ...emptySelection })}>Clear all</Button>
        <Button onClick={() => onApply(draft)}>Apply ({countFilters(draft)})</Button>
      </>
    }>
      <Accordion title="Category" badge={draft.categories.length} defaultOpen={draft.categories.length > 0}>
        {facets.categories.map((c) => check('categories', c.name, c.name, c.count))}
      </Accordion>
      <Accordion title="Color" badge={draft.colors.length} defaultOpen>
        {facets.colors.map((c) => check('colors', c.slug, c.name, c.count, c.hex))}
      </Accordion>
      <Accordion title="Size" badge={draft.sizes.length} defaultOpen>
        <SizePicker selected={draft.sizes} options={facets.sizes.map((s) => ({ value: s, label: s }))}
          onToggle={(s) => set('sizes', toggle(draft.sizes, s))} />
      </Accordion>
      <Accordion title="Price" defaultOpen>
        <div className={styles.price}>
          <TextField label="From" inputMode="numeric" placeholder="0" value={draft.price_from ?? ''} onChange={(e) => set('price_from', digits(e.target.value))} />
          <TextField label="To" inputMode="numeric" placeholder="Max" value={draft.price_to ?? ''} onChange={(e) => set('price_to', digits(e.target.value))} />
        </div>
      </Accordion>
    </Sheet>
  )
}
