// Turns server data into what the form fields hold, and back.
export const SIZE_PRESETS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'ONE']
export const MEASURES = [['chest', 'Chest'], ['length', 'Length'], ['shoulder', 'Shoulder'], ['sleeve', 'Sleeve']]

/** Arabic keyboards type ٤٥٠: read it as 450. */
export const westernDigits = (text) => text
  .replace(/[٠-٩]/g, (digit) => digit.charCodeAt(0) - 0x0660)
  .replace(/[۰-۹]/g, (digit) => digit.charCodeAt(0) - 0x06f0)
  .replace(/٫/g, '.')

const rank = (size) => (SIZE_PRESETS.includes(size) ? SIZE_PRESETS.indexOf(size) : SIZE_PRESETS.length)
export const sortSizes = (sizes) => [...sizes].sort((a, b) => rank(a) - rank(b))

export const productValues = (product) => ({
  name: product?.name ?? '',
  category: product?.category ?? '',
  price: product?.price ? String(Number(product.price)) : '',
  description: product?.description ?? '',
  details: (product?.details ?? []).join('\n'),
  size_fit: product?.size_fit ?? '',
  care: product?.care ?? '',
  size_chart: Object.fromEntries(Object.entries(product?.size_chart ?? {}).map(([size, row]) =>
    [size, Object.fromEntries(Object.entries(row).map(([measure, value]) => [measure, String(value)]))])),
})

export function productPayload(values, id) {
  const chart = Object.entries(values.size_chart)
    .map(([size, row]) => [size, Object.entries(row).filter(([, value]) => value.trim() !== '')])
    .filter(([, filled]) => filled.length)
  return {
    ...(id && { id }),
    name: values.name,
    category: values.category,
    price: values.price.trim() || null,
    description: values.description,
    details: values.details.split('\n').map((line) => line.trim()).filter(Boolean),
    size_fit: values.size_fit,
    care: values.care,
    size_chart: Object.fromEntries(chart.map(([size, filled]) => [size, Object.fromEntries(filled)])),
  }
}

// `was` is the stock when the form opened: the server only writes a number the admin really changed.
const stockEntry = ({ size, stock }) => ({ size, stock: stock === null ? '' : String(stock), was: stock })

export const colorValues = (color) => ({
  color_name: color?.color_name ?? '',
  color_hex: (color?.color_hex ?? '#1a1a1a').toLowerCase(),
  is_new: color?.is_new ?? true,
  sizes: (color?.sizes ?? []).map(stockEntry),
})

/** A size that's re-ticked comes back with its saved stock, not as a brand new one. */
export function addSize(sizes, size, saved) {
  const old = saved.find((item) => item.size === size)
  const entry = old ? stockEntry(old) : { size, stock: '', was: null }
  const order = sortSizes([...sizes.map((item) => item.size), size])
  return order.map((name) => (name === size ? entry : sizes.find((item) => item.size === name)))
}

export const colorPayload = (values, productId, colorId) => ({
  ...(colorId && { id: colorId }),
  product_id: productId,
  color_name: values.color_name,
  color_hex: values.color_hex.toUpperCase(),
  is_new: values.is_new,
  sizes: values.sizes.map(({ size, stock, was }) => ({ size, stock: stock === '' ? null : Number(stock), was })),
})
