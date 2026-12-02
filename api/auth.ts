import type { VercelRequest, VercelResponse } from '@vercel/node'
import bcrypt from 'bcryptjs'
import { dbConfigured, getSql } from './_lib/db.js'
import { clearSession, ipHash, json, readSession, sameOrigin, sessionConfigured, setSession } from './_lib/auth.js'

// A real bcrypt hash of a random string, used so unknown emails take as long as known ones.
const DUMMY = '$2b$12$Y.yx57ExqQq6LXbKJaFDNOziXWqEBeuqdo33bW33THTGkuuiRi5uO'

/**
 * GET  /api/auth          → { configured, authenticated, email }
 * POST /api/auth {action:'login', email, password} | {action:'logout'}
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const configured = dbConfigured() && sessionConfigured()

  if (req.method === 'GET') {
    const s = readSession(req)
    return json(res, 200, { configured, authenticated: !!s, email: s?.email ?? null })
  }
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' })
  if (!sameOrigin(req)) return json(res, 403, { error: 'Forbidden.' })

  const body = typeof req.body === 'string' ? safe(req.body) : (req.body ?? {})

  if (body.action === 'logout') {
    clearSession(res)
    return json(res, 200, { ok: true })
  }
  if (body.action !== 'login') return json(res, 400, { error: 'Bad request.' })
  if (!configured) return json(res, 503, { error: 'The admin is not configured on the server yet.' })

  const sql = (await getSql())!
  const ih = ipHash(req)
  const [{ n }] = await sql`select count(*)::int as n from login_attempts where ip_hash = ${ih} and created_at > now() - interval '15 minutes'`
  if (n >= 8) return json(res, 429, { error: 'Too many attempts. Please wait a few minutes and try again.' })

  const email = String(body.email ?? '').trim().toLowerCase().slice(0, 200)
  const password = String(body.password ?? '').slice(0, 200)
  const rows = email ? await sql`select id, email, password_hash from admins where lower(email) = ${email} limit 1` : []
  const ok = await bcrypt.compare(password, rows[0]?.password_hash ?? DUMMY)
  if (!rows[0] || !ok) {
    await sql`insert into login_attempts (ip_hash) values (${ih})`
    return json(res, 401, { error: 'Those details were not accepted.' })
  }
  await sql`delete from login_attempts where ip_hash = ${ih}`
  setSession(res, { id: rows[0].id, email: rows[0].email })
  return json(res, 200, { ok: true, email: rows[0].email })
}

function safe(s: string) {
  try {
    return JSON.parse(s)
  } catch {
    return {}
  }
}
