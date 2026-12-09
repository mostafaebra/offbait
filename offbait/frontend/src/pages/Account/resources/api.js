import { request } from '../../../shared/api/client'

export const loadOverview = () => request('/api/account/overview')
