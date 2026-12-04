import type { VercelRequest, VercelResponse } from '@vercel/node'
import bcrypt from 'bcryptjs'
import { getSql, dbConfigured, type Sql } from './_lib/db.js'
import { json, readSession, sameOrigin } from './_lib/auth.js'

/**
 * POST /api/admin  { op, ...args }  — the whole admin surface. Every call requires a valid
 * session cookie AND a same-origin request. Inputs are validated here, then written with
 * parameterised SQL (no string concatenation).
 */

const STATUSES = ['draft', 'ongoing', 'completed', 'archived']
const KINDS = ['desktop', 'mobile', 'detail']
const INQ_STATUS = ['new', 'contacted', 'closed', 'spam']
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

class Bad extends Error {}
const str = (v: unknown, max: number, req = false): string | null => {
  const s = typeof v === 'string' ? v.trim() : ''
  if (!s) {
    if (req) throw new Bad('A required field is empty.')
    return null
  }
  if (s.length > max) throw new Bad('A field is too long.')
  return s
}
const list = (v: unknown, max = 40, each = 120): string[] =>
  Array.isArray(v) ? v.filter((x) => typeof x === 'string').map((x) => x.trim().slice(0, each)).filter(Boolean).slice(0, max) : []
const url = (v: unknown): string | null => {
  const s = str(v, 2000)
  if (s && !/^https?:\/\//i.test(s)) throw new Bad('Links must start with http:// or https://.')
  return s
}

function cleanProject(r: any) {
  const slug = str(r.slug, 80, true)!
  if (!SLUG.test(slug)) throw new Bad('The URL slug may only use lowercase letters, numbers and hyphens.')
  const status = String(r.status)
  if (!STATUSES.includes(status)) throw new Bad('Invalid status.')
  const gallery = (Array.isArray(r.gallery) ? r.gallery : []).slice(0, 60).map((m: any) => {
    const src = url(m?.src)
    if (!src || !KINDS.includes(m?.kind)) throw new Bad('Invalid gallery item.')
    return { src, kind: m.kind, ...(str(m.caption, 200) ? { caption: str(m.caption, 200) } : {}) }
  })
  const published = Boolean(r.published) && (status === 'completed' || status === 'ongoing')
  return {
    slug, status, published, gallery,
    title: str(r.title, 160, true)!,
    client: str(r.client, 160),
    category: str(r.category, 60, true)!,
    year: str(r.year, 4),
    summary: str(r.summary, 200) ?? '',
    overview: str(r.overview, 8000),
    challenge: str(r.challenge, 8000),
    objectives: list(r.objectives, 20, 400),
    services: list(r.services),
    technologies: list(r.technologies),
    live_url: url(r.live_url),
    cover_url: url(r.cover_url),
    video_url: url(r.video_url),
    featured: Boolean(r.featured),
    seo_title: str(r.seo_title, 70),
    seo_description: str(r.seo_description, 180),
    og_image_url: url(r.og_image_url),
    sort_order: Number.isFinite(Number(r.sort_order)) ? Math.max(-9999, Math.min(9999, Math.trunc(Number(r.sort_order)))) : 100,
  }
}

function cleanPost(r: any) {
  const slug = str(r.slug, 80, true)!
  if (!SLUG.test(slug)) throw new Bad('The URL slug may only use lowercase letters, numbers and hyphens.')
  const status = r.status === 'published' ? 'published' : 'draft'
  let publishedAt: string | null = null
  if (status === 'published') {
    const d = r.published_at ? new Date(r.published_at) : new Date()
    if (Number.isNaN(d.getTime())) throw new Bad('Invalid publish date.')
    publishedAt = d.toISOString()
  }
  return {
    slug, status, published_at: publishedAt,
    title: str(r.title, 160, true)!,
    excerpt: str(r.excerpt, 300) ?? '',
    content: typeof r.content === 'string' ? r.content.slice(0, 120000) : '',
    cover_url: url(r.cover_url),
    tags: list(r.tags, 8, 40),
    seo_title: str(r.seo_title, 70),
    seo_description: str(r.seo_description, 180),
    og_image_url: url(r.og_image_url),
  }
}

const dbMessage = (e: any) =>
  e?.code === '23505' ? 'That slug is already used by another project.' :
  e?.code === '23503' ? 'That is still in use, so it cannot be removed.' :
  e?.code === '22P02' ? 'Invalid identifier.' : null

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' })
  if (!sameOrigin(req)) return json(res, 403, { error: 'Forbidden.' })
  const session = readSession(req)
  if (!session) return json(res, 401, { error: 'Please sign in again.' })
  if (!dbConfigured()) return json(res, 503, { error: 'The database is not connected.' })

  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body ?? {})
  const sql: Sql = (await getSql())!
  try {
    switch (b.op) {
      /* ── projects ── */
      case 'projects.list':
        return json(res, 200, await sql`select * from projects order by sort_order asc, updated_at desc`)
      case 'projects.get': {
        const rows = await sql`select * from projects where id = ${String(b.id)}`
        return json(res, 200, rows[0] ?? null)
      }
      case 'projects.save': {
        const p = cleanProject(b.row ?? {})
        const gallery = JSON.stringify(p.gallery)
        if (b.id) {
          const rows = await sql`update projects set slug=${p.slug}, title=${p.title}, client=${p.client}, category=${p.category}, status=${p.status}, year=${p.year},
            summary=${p.summary}, overview=${p.overview}, challenge=${p.challenge}, objectives=${p.objectives}, services=${p.services}, technologies=${p.technologies},
            live_url=${p.live_url}, cover_url=${p.cover_url}, gallery=${gallery}::jsonb, video_url=${p.video_url}, featured=${p.featured}, published=${p.published},
            seo_title=${p.seo_title}, seo_description=${p.seo_description}, og_image_url=${p.og_image_url}, sort_order=${p.sort_order}
            where id = ${String(b.id)} returning *`
          if (!rows[0]) return json(res, 404, { error: 'Project not found.' })
          return json(res, 200, rows[0])
        }
        const rows = await sql`insert into projects (slug,title,client,category,status,year,summary,overview,challenge,objectives,services,technologies,live_url,cover_url,gallery,video_url,featured,published,seo_title,seo_description,og_image_url,sort_order)
          values (${p.slug},${p.title},${p.client},${p.category},${p.status},${p.year},${p.summary},${p.overview},${p.challenge},${p.objectives},${p.services},${p.technologies},${p.live_url},${p.cover_url},${gallery}::jsonb,${p.video_url},${p.featured},${p.published},${p.seo_title},${p.seo_description},${p.og_image_url},${p.sort_order}) returning *`
        return json(res, 200, rows[0])
      }
      case 'projects.patch': {
        const id = String(b.id)
        if (typeof b.published === 'boolean') {
          const rows = await sql`update projects set published = (${b.published} and status in ('completed','ongoing')) where id = ${id} returning published`
          if (b.published && rows[0] && !rows[0].published) return json(res, 400, { error: 'Only completed or in-progress projects can be published.' })
        }
        if (typeof b.featured === 'boolean') await sql`update projects set featured = ${b.featured} where id = ${id}`
        return json(res, 200, { ok: true })
      }
      case 'projects.delete':
        await sql`delete from projects where id = ${String(b.id)}`
        return json(res, 200, { ok: true })

      /* ── journal posts ── */
      case 'posts.list':
        return json(res, 200, await sql`select id, slug, title, excerpt, cover_url, tags, status, published_at, updated_at from posts order by coalesce(published_at, updated_at) desc`)
      case 'posts.get': {
        const rows = await sql`select * from posts where id = ${String(b.id)}`
        return json(res, 200, rows[0] ?? null)
      }
      case 'posts.save': {
        const p = cleanPost(b.row ?? {})
        if (b.id) {
          const rows = await sql`update posts set slug=${p.slug}, title=${p.title}, excerpt=${p.excerpt}, content=${p.content}, cover_url=${p.cover_url}, tags=${p.tags}, status=${p.status}, published_at=${p.published_at},
            seo_title=${p.seo_title}, seo_description=${p.seo_description}, og_image_url=${p.og_image_url} where id = ${String(b.id)} returning *`
          if (!rows[0]) return json(res, 404, { error: 'Post not found.' })
          return json(res, 200, rows[0])
        }
        const rows = await sql`insert into posts (slug,title,excerpt,content,cover_url,tags,status,published_at,seo_title,seo_description,og_image_url)
          values (${p.slug},${p.title},${p.excerpt},${p.content},${p.cover_url},${p.tags},${p.status},${p.published_at},${p.seo_title},${p.seo_description},${p.og_image_url}) returning *`
        return json(res, 200, rows[0])
      }
      case 'posts.delete':
        await sql`delete from posts where id = ${String(b.id)}`
        return json(res, 200, { ok: true })

      /* ── categories ── */
      case 'categories.list':
        return json(res, 200, await sql`select id, label, sort_order from categories order by sort_order asc`)
      case 'categories.upsert': {
        const id = str(b.id, 60, true)!
        if (!SLUG.test(id)) throw new Bad('Invalid category id.')
        const label = str(b.label, 60, true)!
        const sort = Math.trunc(Number(b.sort_order)) || 0
        await sql`insert into categories (id,label,sort_order) values (${id},${label},${sort}) on conflict (id) do update set label = excluded.label, sort_order = excluded.sort_order`
        return json(res, 200, { ok: true })
      }
      case 'categories.delete':
        await sql`delete from categories where id = ${String(b.id)}`
        return json(res, 200, { ok: true })

      /* ── inquiries ── */
      case 'inquiries.list':
        return json(res, 200, await sql`select id,created_at,name,contact_method,contact_value,project_type,platform,styles,features,budget,timeline,existing_site,references_text,message,status,notify_status from inquiries order by created_at desc limit 300`)
      case 'inquiries.setStatus':
        if (!INQ_STATUS.includes(b.status)) throw new Bad('Invalid status.')
        await sql`update inquiries set status = ${b.status} where id = ${String(b.id)}`
        return json(res, 200, { ok: true })
      case 'inquiries.delete':
        await sql`delete from inquiries where id = ${String(b.id)}`
        return json(res, 200, { ok: true })

      /* ── settings & account ── */
      case 'settings.get': {
        const rows = await sql`select notification_email, whatsapp_number from site_settings where id = 1`
        return json(res, 200, rows[0] ?? { notification_email: null, whatsapp_number: null })
      }
      case 'settings.save': {
        const email = str(b.notification_email, 200)
        if (email && !EMAIL.test(email)) throw new Bad('Enter a valid email address.')
        const wa = str(b.whatsapp_number, 40)
        await sql`insert into site_settings (id, notification_email, whatsapp_number) values (1, ${email}, ${wa})
                  on conflict (id) do update set notification_email = excluded.notification_email, whatsapp_number = excluded.whatsapp_number, updated_at = now()`
        return json(res, 200, { ok: true })
      }
      case 'account.changePassword': {
        const next = String(b.next ?? '')
        if (next.length < 10 || next.length > 200) throw new Bad('Use a password of at least 10 characters.')
        const rows = await sql`select password_hash from admins where id = ${session.id}`
        if (!rows[0] || !(await bcrypt.compare(String(b.current ?? ''), rows[0].password_hash))) return json(res, 400, { error: 'Your current password is not correct.' })
        await sql`update admins set password_hash = ${await bcrypt.hash(next, 12)} where id = ${session.id}`
        return json(res, 200, { ok: true })
      }
      default:
        return json(res, 400, { error: 'Unknown operation.' })
    }
  } catch (e: any) {
    if (e instanceof Bad) return json(res, 400, { error: e.message })
    const m = dbMessage(e)
    if (m) return json(res, 400, { error: m })
    console.error('admin op failed', b?.op, e?.code, e?.message)
    return json(res, 500, { error: 'Something went wrong on the server.' })
  }
}
