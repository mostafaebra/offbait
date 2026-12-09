import { post } from '../../../../shared/api/client'

export const loadOrders = (filters) => post('/api/admin/orders/list', filters)
