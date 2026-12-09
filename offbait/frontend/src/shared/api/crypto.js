/**
 * Payload encryption: ECDH (P-256) + HKDF + AES-256-GCM, mirroring backend/app/core/crypto.py.
 * This is an extra layer on top of HTTPS. It hides bodies in the Network tab; it cannot hide data
 * from someone who controls the browser, so the server still validates and authorises everything.
 */
import { clientError } from './errors'

const encoder = new TextEncoder()
const decoder = new TextDecoder()
const SALT = encoder.encode('offbait-payload-v1')
const CURVE = { name: 'ECDH', namedCurve: 'P-256' }

const toBase64 = (buffer) => {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  // In chunks: photo uploads are megabytes long.
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(binary)
}
const fromBase64 = (text) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0))

export async function createSession(serverKey, keyId) {
  const { subtle } = crypto
  const pair = await subtle.generateKey(CURVE, false, ['deriveBits'])
  const server = await subtle.importKey('raw', fromBase64(serverKey), CURVE, false, [])
  const shared = await subtle.deriveBits({ name: 'ECDH', public: server }, pair.privateKey, 256)
  const material = await subtle.importKey('raw', shared, 'HKDF', false, ['deriveKey'])
  const derive = (label, usage) =>
    subtle.deriveKey(
      { name: 'HKDF', hash: 'SHA-256', salt: SALT, info: encoder.encode(label) },
      material,
      { name: 'AES-GCM', length: 256 },
      false,
      [usage],
    )
  const sendKey = await derive('client-to-server', 'encrypt')
  const receiveKey = await derive('server-to-client', 'decrypt')

  return {
    keyId,
    clientKey: toBase64(await subtle.exportKey('raw', pair.publicKey)),
    /** `binding` ties the ciphertext to one method, path and request ID. */
    async seal(data, binding) {
      const iv = crypto.getRandomValues(new Uint8Array(12))
      const sealed = await subtle.encrypt(
        { name: 'AES-GCM', iv, additionalData: encoder.encode(binding) },
        sendKey,
        encoder.encode(JSON.stringify(data)),
      )
      return { iv: toBase64(iv), data: toBase64(sealed) }
    },
    async open(envelope, binding) {
      try {
        const plain = await subtle.decrypt(
          { name: 'AES-GCM', iv: fromBase64(envelope.iv), additionalData: encoder.encode(binding) },
          receiveKey,
          fromBase64(envelope.data),
        )
        return JSON.parse(decoder.decode(plain))
      } catch {
        throw clientError('DECRYPT_FAILED')
      }
    },
  }
}

export function assertSecureContext() {
  if (!window.isSecureContext || !window.crypto?.subtle) throw clientError('INSECURE_CONTEXT')
}
