/** Two overlapping photos: a back view behind, a different piece's front on top. */
export function heroPhotos(items) {
  const [first] = items
  if (!first) return []
  const withBack = [...items].reverse().find((item) => item.image_back && item !== first)
    ?? (first.image_back ? first : null)
  const second = items.find((item) => item !== first)
  const photo = (place, item, view) => ({
    place,
    base: item[`image_${view}`],
    alt: `${item.name} in ${item.color_name}${view === 'back' ? ', back' : ''}`,
  })
  const behind = withBack ? photo('back', withBack, 'back') : second && photo('back', second, 'front')
  return [behind, photo('front', first, 'front')].filter(Boolean)
}
