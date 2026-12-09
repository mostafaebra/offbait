import { post } from '../../../shared/api/client'

export const sendMessage = (data) => post('/api/contact', data)
