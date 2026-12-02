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
    const projects = await sql`select * from projects where published = true and status in ('completed','ongoing') order by sort_order asc, updated_at desc`
    const categories = await sql`select id, label, sort_order from categories order by sort_order asc`
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=600')
    return res.status(200).json({ projects, categories })
  } catch {
    res.setHeader('Cache-Control', 'no-store')
    return res.status(500).json({ error: 'Could not load projects.' })
  }
}
