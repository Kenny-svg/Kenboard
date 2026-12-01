import { USERS, DEMO_PASSWORD } from '@/data/users'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

/** Random network latency in [min, max] ms. */
export const latency = (min = 250, max = 800) => wait(min + Math.random() * (max - min))

/** Simulated round-trip to the backend. */
export async function request(resolver, { min, max } = {}) {
  await latency(min, max)
  return typeof resolver === 'function' ? resolver() : resolver
}

/** Fake auth endpoint: simulates network latency and returns a pseudo-JWT. */
export async function login(email, password) {
  await latency(650, 1050)
  const user = USERS.find((u) => u.email.toLowerCase() === String(email).trim().toLowerCase())
  if (!user || password !== DEMO_PASSWORD) {
    throw new Error('Incorrect email or password.')
  }
  const payload = { sub: user.id, iat: Date.now(), exp: Date.now() + 1000 * 60 * 60 * 24 * 7 }
  const token = `kb.${btoa(JSON.stringify(payload))}.demo`
  return { user, token }
}

export function isTokenValid(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.exp > Date.now()
  } catch {
    return false
  }
}

// Attachments are persisted to localStorage as data URLs, which caps practical size.
export const MAX_ATTACHMENT_BYTES = 1024 * 1024

/** Reads the file and reports simulated upload progress (0..1) before resolving with a URL. */
export function uploadFile(file, onProgress) {
  return new Promise((resolve, reject) => {
    if (file.size > MAX_ATTACHMENT_BYTES) {
      reject(new Error('Files must be 1 MB or smaller.'))
      return
    }
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read file.'))
    reader.onload = () => {
      const duration = 800 + Math.min(file.size / 600, 1800)
      const start = performance.now()
      const tick = () => {
        const p = Math.min(1, (performance.now() - start) / duration)
        onProgress?.(p)
        if (p < 1) setTimeout(tick, 70)
        else resolve({ url: reader.result })
      }
      tick()
    }
    reader.readAsDataURL(file)
  })
}
