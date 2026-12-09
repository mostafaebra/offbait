import { clearCatalogCache } from '../../../../shared/api/catalog'
import { post } from '../../../../shared/api/client'

export const loadOrder = (number) => post('/api/admin/orders/detail', { number })

export async function changeOrder(number, action) {
  const reply = await post('/api/admin/orders/action', { number, action })
  if (action === 'cancel') clearCatalogCache() // its pieces are back in stock
  return reply
}
