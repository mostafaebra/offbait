import { assertSecureContext, createSession } from './crypto'
import { ApiError, clientError } from './errors'

const TIMEOUT_MS = 20_000
export const SESSION_EXPIRED = 'ob:session-expired'
export const ADMIN_SESSION_EXPIRED = 'ob:admin-session-expired'
let sessionPromise = null

async function send(path, options, timeout = TIMEOUT_MS) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)
  try {
    const response = await fetch(path, { ...options, credentials: 'same-origin', signal: controller.signal })
    const payload = await response.json()
    return { response, payload }
  } catch (error) {
    if (controller.signal.aborted) throw clientError('TIMEOUT')
    if (!navigator.onLine) throw clientError('OFFLINE')
    // fetch failed, or a proxy answered with something that isn't JSON.
    console.error(error)
    throw clientError('SERVER_UNREACHABLE')
  } finally {
    clearTimeout(timer)
  }
}

function getSession() {
  sessionPromise ??= (async () => {
    assertSecureContext()
    const { response, payload } = await send('/api/security/public-key')
    if (!response.ok) throw clientError('SERVER_UNREACHABLE', response.status)
    return createSession(payload.key, payload.key_id)
  })().catch((error) => {
    sessionPromise = null
    throw error
  })
  return sessionPromise
}

/** The only way the app talks to the API. `data` is always sent encrypted. */
export async function request(path, { method = 'GET', data, timeout } = {}, retried = false) {
  const session = await getSession()
  const requestId = crypto.randomUUID()
  const binding = `${method}|${path}|${requestId}`
  const headers = { 'X-Client-Key': session.clientKey, 'X-Key-Id': session.keyId, 'X-Request-Id': requestId }
  let body
  if (data !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(await session.seal(data, `req|${binding}`))
  }

  let { response, payload } = await send(path, { method, headers, body }, timeout)
  const encrypted = response.headers.get('X-Encrypted') === '1'
  if (encrypted) payload = await session.open(payload, `res|${binding}|${response.status}`)

  if (!response.ok) {
    if (payload?.error?.code === 'KEY_EXPIRED' && !retried) {
      sessionPromise = null // the server rotated its key: handshake again, once
      return request(path, { method, data, timeout }, true)
    }
    if (payload?.error?.code === 'AUTH_REQUIRED') window.dispatchEvent(new Event(SESSION_EXPIRED))
    if (payload?.error?.code === 'ADMIN_AUTH_REQUIRED') window.dispatchEvent(new Event(ADMIN_SESSION_EXPIRED))
    if (payload?.error) throw new ApiError(payload.error, response.status)
    throw clientError('SERVER_UNREACHABLE', response.status)
  }
  if (!encrypted) throw clientError('DECRYPT_FAILED') // never trust a plaintext "success"
  return payload
}

export const post = (path, data = {}, options) => request(path, { ...options, method: 'POST', data })
