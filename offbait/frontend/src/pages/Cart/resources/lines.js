/** The quoted lines still in the cart, with the quantity the customer sees right now,
 *  so removed lines don't flash back while a new quote is loading. */
export const visibleLines = (quoted, items) => quoted.flatMap((line) => {
  const item = items.find((i) => i.variant_id === line.variant_id)
  return item ? [{ ...line, quantity: item.quantity }] : []
})
