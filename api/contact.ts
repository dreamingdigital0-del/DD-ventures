import type { VercelRequest, VercelResponse } from '@vercel/node'
import { dbConfigured, getSql } from './_lib/db.js'
import { ipHash, sameOrigin } from './_lib/auth.js'

/**
 * POST /api/contact — public contact form. Saves to Neon, then emails the studio (Resend) if configured.
 * Server env: DATABASE_URL, IP_HASH_SALT, optional RESEND_API_KEY + RESEND_FROM, NOTIFY_FALLBACK_EMAIL, SITE_URL.
 */
const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '')
const list = (v: unknown, n = 12) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').map((x) => x.trim().slice(0, 60)).slice(0, n) : [])
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' })
  if (req.headers.origin && !sameOrigin(req)) return res.status(403).json({ error: 'Forbidden.' })
  if (!dbConfigured()) return res.status(503).json({ error: 'The contact form is not connected yet. Please try again later.' })

  const b = (typeof req.body === 'string' ? safeJson(req.body) : req.body) ?? {}
  if (clip(b.company, 200) || Number(b.elapsedMs) < 2500) return res.status(200).json({ ok: true }) // bots: accept silently, store nothing

  const method = b.method === 'email' ? 'email' : 'whatsapp'
  const contact = clip(b.contact, 120)
  const name = clip(b.name, 120)
  const message = clip(b.message, 4000)
  if (name.length < 2 || message.length < 10 || b.consent !== true) return res.status(400).json({ error: 'Please complete the required fields.' })
  if (method === 'email' ? !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact) : contact.replace(/\D/g, '').length < 8) {
    return res.status(400).json({ error: method === 'email' ? 'Enter a valid email address.' : 'Enter a valid WhatsApp number.' })
  }

  const sql = (await getSql())!
  const ih = ipHash(req)
  try {
    const [{ n }] = await sql`select count(*)::int as n from inquiries where ip_hash = ${ih} and created_at > now() - interval '1 hour'`
    if (n >= 5) return res.status(429).json({ error: 'Too many requests. Please try again later.' })

    const platform = ['wordpress', 'custom', 'not_sure'].includes(b.platform) ? b.platform : 'not_sure'
    const styles = list(b.styles), features = list(b.features)
    const projectType = clip(b.projectType, 80) || null, budget = clip(b.budget, 60) || null, timeline = clip(b.timeline, 60) || null
    const existing = clip(b.existingSite, 300) || null, refs = clip(b.references, 600) || null

    const [row] = await sql`insert into inquiries (name, contact_method, contact_value, project_type, platform, styles, features, budget, timeline, existing_site, references_text, message, ip_hash)
      values (${name}, ${method}, ${contact}, ${projectType}, ${platform}, ${styles}, ${features}, ${budget}, ${timeline}, ${existing}, ${refs}, ${message}, ${ih}) returning id`

    let notify: 'sent' | 'failed' | 'not_configured' = 'not_configured'
    const [settings] = await sql`select notification_email from site_settings where id = 1`
    const to = settings?.notification_email || process.env.NOTIFY_FALLBACK_EMAIL
    if (to && process.env.RESEND_API_KEY) {
      try {
        const r = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            from: process.env.RESEND_FROM || 'Digital Dynasty Ventures <onboarding@resend.dev>',
            to: [to],
            subject: `New project request — ${name}`,
            html: `<h2>New project request</h2><p><b>${esc(name)}</b> prefers <b>${method === 'whatsapp' ? 'WhatsApp' : 'email'}</b>: ${esc(contact)}</p>
<ul><li>Type: ${esc(projectType ?? '—')}</li><li>Built with: ${esc(platform)}</li><li>Style: ${esc(styles.join(', ') || '—')}</li><li>Features: ${esc(features.join(', ') || '—')}</li><li>Budget: ${esc(budget ?? '—')}</li><li>Timeline: ${esc(timeline ?? '—')}</li><li>Existing site: ${esc(existing ?? '—')}</li><li>References: ${esc(refs ?? '—')}</li></ul>
<p style="white-space:pre-wrap">${esc(message)}</p>`,
          }),
        })
        notify = r.ok ? 'sent' : 'failed'
      } catch {
        notify = 'failed'
      }
    }
    await sql`update inquiries set notify_status = ${notify} where id = ${row.id}`
    return res.status(200).json({ ok: true })
  } catch (e) {
    console.error('contact failed', (e as Error).message)
    return res.status(500).json({ error: 'We could not save your request. Please try again.' })
  }
}

function safeJson(s: string) {
  try {
    return JSON.parse(s)
  } catch {
    return null
  }
}
