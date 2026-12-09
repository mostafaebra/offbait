import { post } from '../../../shared/api/client'

export const requestCode = (email) => post('/api/auth/request-code', { email })
export const verifyCode = (email, code) => post('/api/auth/verify-code', { email, code })
