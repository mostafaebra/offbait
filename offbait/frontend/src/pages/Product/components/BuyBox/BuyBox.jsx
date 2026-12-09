import { useState } from 'react'
import { useCart } from '../../../../app/providers/CartProvider'
import AddedNotice from '../../../../shared/components/AddedNotice/AddedNotice'
import Button from '../../../../shared/components/Button/Button'
import ErrorAlert from '../../../../shared/components/ErrorAlert/ErrorAlert'
import Icon from '../../../../shared/components/Icon/Icon'
import QuantityStepper from '../../../../shared/components/QuantityStepper/QuantityStepper'
import SizePicker from '../../../../shared/components/SizePicker/SizePicker'
import styles from './BuyBox.module.css'

/** Parent gives this a `key` per colour, so the chosen size resets when the colour changes. */
export default function BuyBox({ colorway, onSizeGuide }) {
  const { add } = useCart()
  const [variant, setVariant] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [missingSize, setMissingSize] = useState(false)
  const [added, setAdded] = useState(false)
  const soldOut = colorway.variants.every((v) => !v.available)

  const submit = () => {
    if (!variant) return setMissingSize(true)
    add(variant.id, quantity)
    setAdded(true)
  }

  return (
    <div className="stack">
      <SizePicker legend={variant ? `Size — ${variant.size}` : 'Size'} invalid={missingSize} selected={[variant?.id]}
        options={colorway.variants.map((v) => ({ value: v.id, label: v.size, soldOut: !v.available }))}
        onToggle={(id) => { setVariant(colorway.variants.find((v) => v.id === id)); setMissingSize(false); setAdded(false) }} />
      <button type="button" className={`textLink ${styles.guide}`} onClick={onSizeGuide}><Icon name="ruler" size={16} /> Size guide</button>
      {missingSize && <ErrorAlert error={{ message: 'Please select a size.' }} />}
      <div className={styles.buy}>
        <div className={styles.quantity}>
          <span className="label">Quantity</span>
          <QuantityStepper value={quantity} onChange={setQuantity} />
        </div>
        <Button icon="bag" onClick={submit} disabled={soldOut} className={styles.add}>
          {soldOut ? 'Sold out' : 'Add to cart'}
        </Button>
      </div>
      {added && <AddedNotice />}
    </div>
  )
}
