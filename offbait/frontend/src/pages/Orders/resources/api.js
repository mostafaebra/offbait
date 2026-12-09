import { request } from '../../../shared/api/client'

export const loadOrders = () => request('/api/orders/mine')
