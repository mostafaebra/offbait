import { post, request } from '../../../shared/api/client'

export const loadProfile = () => request('/api/account/profile')
export const saveName = (first_name) => post('/api/account/profile', { first_name })
export const saveAddress = (address) => post('/api/account/addresses', address)
export const deleteAddress = (id) => post('/api/account/addresses/delete', { id })
