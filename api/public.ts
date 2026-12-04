import type { VercelRequest, VercelResponse } from '@vercel/node'
import { dbConfigured, getSql } from './_lib/db.js'

/** GET /api/public → published projects + categories for the public website. */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed.' })
  if (!dbConfigured()) {
    res.setHeader('Cache-Control', 'no-store')
    return res.status(503).json({ error: 'not_configured' })
  }
  try {
    const sql = (await getSql())!
    const q = req.query ?? {}
    if (q.posts) {
      const posts = await sql`select id, slug, title, excerpt, cover_url, tags, status, published_at, seo_title, seo_description, og_image_url, updated_at from posts where status = 'published' and published_at <= now() order by published_at desc limit 100`
      res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=600')
      return res.status(200).json({ posts })
    }
    if (q.post) {
      const rows = await sql`select * from posts where slug = ${String(q.post)} and status = 'published' and published_at <= now()`
      if (!rows[0]) {
        res.setHeader('Cache-Control', 'public, s-maxage=30')
        return res.status(404).json({ error: 'not_found' })
      }
      res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=600')
      return res.status(200).json({ post: rows[0] })
    }
    const projects = await sql`select * from projects where published = true and status in ('completed','ongoing') order by sort_order asc, updated_at desc`
    const categories = await sql`select id, label, sort_order from categories order by sort_order asc`
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=600')
    return res.status(200).json({ projects, categories })
  } catch (e) {
    console.error('public: query failed', (e as Error).message)
    res.setHeader('Cache-Control', 'no-store')
    return res.status(500).json({ error: 'Could not load projects.' })
  }
}
