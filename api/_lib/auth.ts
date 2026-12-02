import type { VercelRequest, VercelResponse } from '@vercel/node'
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

const COOKIE = 'ddv_session'
const MAX_AGE = 60 * 60 * 24 * 7 // 7 days

export const sessionConfigured = () => Boolean(process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 24)

const b64 = (s: string) => Buffer.from(s).toString('base64url')
const mac = (data: string) => createHmac('sha256', process.env.SESSION_SECRET!).update(data).digest('base64url')

export type Session = { id: string; email: string }

export function setSession(res: VercelResponse, s: Session) {
  const payload = b64(JSON.stringify({ ...s, exp: Math.floor(Date.now() / 1000) + MAX_AGE }))
  const token = `${payload}.${mac(payload)}`
  res.setHeader('Set-Cookie', `${COOKIE}=${token}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Strict`)
}
export function clearSession(res: VercelResponse) {
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`)
}

export function readSession(req: VercelRequest): Session | null {
  if (!sessionConfigured()) return null
  const raw = (req.headers.cookie ?? '').split(';').map((c) => c.trim()).find((c) => c.startsWith(`${COOKIE}=`))
  if (!raw) return null
  const [payload, sig] = raw.slice(COOKIE.length + 1).split('.')
  if (!payload || !sig) return null
  const expected = Buffer.from(mac(payload))
  const given = Buffer.from(sig)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null
  try {
    const d = JSON.parse(Buffer.from(payload, 'base64url').toString())
    if (typeof d.exp !== 'number' || d.exp < Date.now() / 1000) return null
    return { id: String(d.id), email: String(d.email) }
  } catch {
    return null
  }
}

/** For state-changing requests: the browser must say the request came from this same site. */
export function sameOrigin(req: VercelRequest): boolean {
  const origin = req.headers.origin
  if (!origin) return false
  try {
    const o = new URL(origin).host
    const allowed = new Set([req.headers.host, process.env.SITE_URL ? new URL(process.env.SITE_URL).host : ''])
    return allowed.has(o)
  } catch {
    return false
  }
}

export function ipHash(req: VercelRequest): string {
  const ip = String(req.headers['x-forwarded-for'] ?? req.socket?.remoteAddress ?? '').split(',')[0].trim()
  return createHash('sha256').update(`${ip}|${process.env.IP_HASH_SALT ?? ''}`).digest('hex')
}

export const json = (res: VercelResponse, status: number, body: unknown) => {
  res.setHeader('Cache-Control', 'no-store')
  return res.status(status).json(body)
}
