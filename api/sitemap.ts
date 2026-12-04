import type { VercelRequest, VercelResponse } from '@vercel/node'
import { dbConfigured, getSql } from './_lib/db.js'

/** /sitemap.xml (rewritten to this function): static pages + every published project. */
export default async function handler(_req: VercelRequest, res: VercelResponse) {
  const site = (process.env.SITE_URL || process.env.VITE_SITE_URL || 'https://digitaldynastyventures.com').replace(/\/$/, '')
  const urls: { loc: string; lastmod?: string }[] = ['/', '/work', '/services', '/journal', '/about', '/contact', '/privacy', '/terms'].map((p) => ({ loc: site + p }))
  if (dbConfigured()) {
    try {
      const sql = (await getSql())!
      const rows = await sql`select slug, updated_at from projects where published = true and status in ('completed','ongoing')`
      for (const r of rows) urls.push({ loc: `${site}/work/${r.slug}`, lastmod: new Date(r.updated_at).toISOString().slice(0, 10) })
      const posts = await sql`select slug, updated_at from posts where status = 'published' and published_at <= now()`
      for (const r of posts) urls.push({ loc: `${site}/journal/${r.slug}`, lastmod: new Date(r.updated_at).toISOString().slice(0, 10) })
    } catch (e) {
      console.error('sitemap: query failed', (e as Error).message) // fall back to static URLs
    }
  }
  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
  res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`)
}
