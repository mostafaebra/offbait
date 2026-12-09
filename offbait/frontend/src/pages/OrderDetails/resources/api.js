import { post } from '../../../shared/api/client'

export const loadOrder = (number) => post('/api/orders/detail', { number })
