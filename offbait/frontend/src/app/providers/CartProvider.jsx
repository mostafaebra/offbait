import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { readJson, writeJson } from '../../shared/lib/storage'

// Only variant IDs and quantities are kept in the browser. Prices always come from the server.
const KEY = 'ob_cart'
const MAX = 10
const CartContext = createContext(null)
export const useCart = () => useContext(CartContext)

const load = () => {
  const saved = readJson(KEY, [])
  return Array.isArray(saved)
    ? saved.filter((i) => Number.isInteger(i?.variant_id) && i.quantity >= 1 && i.quantity <= MAX).slice(0, 30)
    : []
}

export default function CartProvider({ children }) {
  const [items, setItems] = useState(load)

  useEffect(() => { writeJson(KEY, items) }, [items])
  useEffect(() => {
    const sync = (event) => event.key === KEY && setItems(load()) // another tab changed the cart
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  const add = useCallback((variantId, quantity) => {
    setItems((list) => {
      const found = list.find((i) => i.variant_id === variantId)
      if (!found) return [...list, { variant_id: variantId, quantity }]
      return list.map((i) => (i === found ? { ...i, quantity: Math.min(MAX, i.quantity + quantity) } : i))
    })
  }, [])
  const setQuantity = useCallback((variantId, quantity) => {
    setItems((list) => list.map((i) => (i.variant_id === variantId ? { ...i, quantity } : i)))
  }, [])
  const remove = useCallback((...variantIds) => {
    setItems((list) => list.filter((i) => !variantIds.includes(i.variant_id)))
  }, [])
  const clear = useCallback(() => setItems([]), [])

  const value = useMemo(
    () => ({ items, add, setQuantity, remove, clear, count: items.reduce((n, i) => n + i.quantity, 0) }),
    [items, add, setQuantity, remove, clear],
  )
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
