// Filters live in the page URL, so Back works and a filtered view can be shared.
export const SORTS = [
  ['featured', 'Featured'], ['newest', 'Newest'],
  ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'],
]
const LISTS = ['categories', 'colors', 'sizes']

const price = (value) => (value && /^\d{1,6}(\.\d{1,2})?$/.test(value) ? value : null)

export function readFilters(params) {
  const sort = SORTS.some(([v]) => v === params.get('sort')) ? params.get('sort') : 'featured'
  return {
    q: (params.get('q') ?? '').slice(0, 60),
    categories: params.getAll('categories'),
    colors: params.getAll('colors'),
    sizes: params.getAll('sizes'),
    price_from: price(params.get('price_from')),
    price_to: price(params.get('price_to')),
    sort,
  }
}

export function writeFilters(filters) {
  const params = new URLSearchParams()
  if (filters.q) params.set('q', filters.q)
  for (const key of LISTS) filters[key].forEach((v) => params.append(key, v))
  for (const key of ['price_from', 'price_to']) if (filters[key]) params.set(key, filters[key])
  if (filters.sort !== 'featured') params.set('sort', filters.sort)
  return params
}

export const countFilters = (f) =>
  f.categories.length + f.colors.length + f.sizes.length + (f.price_from || f.price_to ? 1 : 0)

export const emptySelection = { categories: [], colors: [], sizes: [], price_from: null, price_to: null }

export const toggle = (list, value) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value])
