import { post } from '../../../../shared/api/client'

export const loadMessages = (page) => post('/api/admin/messages/list', { page })
