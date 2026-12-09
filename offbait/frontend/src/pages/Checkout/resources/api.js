import { clearCatalogCache } from '../../../shared/api/catalog'
import { post, request } from '../../../shared/api/client'
import { readJson, writeJson } from '../../../shared/lib/storage'

/**
 * One key per cart: if the network drops and the customer presses "Place order" again,
 * the server returns the first order instead of creating a second one.
 */
export function checkoutKey(cartKey) {
  const saved = readJson('ob_checkout', null, 'sessionStorage')
  if (saved?.cartKey === cartKey) return saved.id
  const id = crypto.randomUUID()
  writeJson('ob_checkout', { cartKey, id }, 'sessionStorage')
  return id
}

export async function placeOrder(data) {
  const { order } = await post('/api/orders/create', data)
  writeJson('ob_checkout', null, 'sessionStorage')
  clearCatalogCache() // stock may have changed
  return order
}

export const loadProfile = () => request('/api/account/profile')
