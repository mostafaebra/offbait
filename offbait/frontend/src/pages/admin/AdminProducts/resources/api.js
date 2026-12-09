import { request } from '../../../../shared/api/client'

export const loadProducts = () => request('/api/admin/products')
