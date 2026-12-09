/** "You might also like": every other card, without the one being viewed. */
export const relatedTo = (product, slug, colorSlug) =>
  product.related.filter((r) => !(r.product_slug === slug && r.color_slug === colorSlug))
