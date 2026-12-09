import { money } from './format'

export const shippingText = (fee, currency) => (fee === null ? 'Confirmed before delivery' : money(fee, currency))

export const totalText = (value, currency) => (value === null ? '[TOTAL]' : money(value, currency))
