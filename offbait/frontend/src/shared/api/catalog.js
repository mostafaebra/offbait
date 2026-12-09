// Catalog calls are used by several pages, with a short in-memory cache so moving around is instant.
import { post } from './client'

const TTL_MS = 60_000
const cache = new Map()

function cached(key, load) {
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < TTL_MS) return hit.promise
  const promise = load().catch((error) => {
    cache.delete(key)
    throw error
  })
  cache.set(key, { at: Date.now(), promise })
  return promise
}

export const listProducts = (filters = {}) =>
  cached(`list:${JSON.stringify(filters)}`, () => post('/api/catalog/list', filters))

export const getProduct = (slug) => cached(`product:${slug}`, () => post('/api/catalog/product', { slug }))

export const clearCatalogCache = () => cache.clear()
