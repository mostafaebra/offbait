/** A missing price shows the design's placeholder; we never guess numbers. */
export function money(value, currency = 'EGP') {
  if (value === null || value === undefined) return '[PRICE]'
  const amount = Number(value)
  return `${currency} ${amount.toLocaleString('en-US', { minimumFractionDigits: amount % 1 ? 2 : 0 })}`
}

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

export const productUrl = (slug, color) => `/products/${slug}${color ? `?color=${color}` : ''}`
