import { clearCatalogCache } from '../../../../shared/api/catalog'
import { post, request } from '../../../../shared/api/client'

const UPLOAD_TIMEOUT_MS = 120_000

// Changes run one after another: each reply is the whole product, so an older one must not arrive last.
let queue = Promise.resolve()

function change(path, data, options) {
  const result = queue.then(async () => {
    const reply = await post(path, data, options)
    clearCatalogCache() // so "View store" in this tab shows the change immediately
    return reply
  })
  queue = result.catch(() => {})
  return result
}

export const loadProduct = (id) => post('/api/admin/products/detail', { id })
export const loadCategories = () => request('/api/admin/products').then((reply) => reply.categories)

export const saveProduct = (product) => change('/api/admin/products/save', product)
export const publishProduct = (id, published) => change('/api/admin/products/publish', { id, published })
export const deleteProduct = (id) => change('/api/admin/products/delete', { id })
export const saveColor = (color) => change('/api/admin/colors/save', color)
export const deleteColor = (id) => change('/api/admin/colors/delete', { id })
export const uploadPhoto = (colorId, view, data) =>
  change('/api/admin/colors/image', { color_id: colorId, view, data }, { timeout: UPLOAD_TIMEOUT_MS })
export const removePhoto = (colorId, view) => change('/api/admin/colors/image/delete', { color_id: colorId, view })
