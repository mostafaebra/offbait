import { useCart } from '../../app/providers/CartProvider'
import { post } from '../api/client'
import { useAsync } from './useAsync'

/** The server's current prices and stock for what's in the cart. */
export function useQuote() {
  const { items } = useCart()
  const key = JSON.stringify(items)
  const quote = useAsync(() => (items.length ? post('/api/cart/quote', { items }) : Promise.resolve(null)), key)
  return { ...quote, stale: quote.key !== key || quote.loading, cartKey: key }
}
