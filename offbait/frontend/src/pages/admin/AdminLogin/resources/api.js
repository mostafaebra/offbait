import { post } from '../../../../shared/api/client'

export const signIn = (email, password) => post('/api/admin/auth/login', { email, password })
