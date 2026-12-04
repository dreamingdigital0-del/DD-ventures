import type { VercelRequest, VercelResponse } from '@vercel/node'
import { readFile } from 'node:fs/promises'
import { dbConfigured, getSql } from './_lib/db.js'

/**
 * Serves the single-page app's index.html with the right title, description, social-preview image
 * and structured data already in the HTML for /journal/:slug and /work/:slug, so search engines
 * and link-preview bots (WhatsApp, LinkedIn, X) see them without running JavaScript.
 * Visitors get the normal app; unknown slugs return a 404 status with the same shell.
 */

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s)

async function baseHtml(req: VercelRequest): Promise<string> {
  if (process.env.LOCAL_INDEX_HTML) return readFile(process.env.LOCAL_INDEX_HTML, 'utf8')
  const proto = String(req.headers['x-forwarded-proto'] ?? 'https').split(',')[0]
  const r = await fetch(`${proto}://${req.headers.host}/index.html`)
  if (!r.ok) throw new Error('index unavailable')
  return r.text()
}

function inject(html: string, m: { title: string; description: string; url: string; image: string; type: 'article' | 'website'; ld: object }) {
  const t = esc(m.title), d = esc(m.description), u = esc(m.url), i = esc(m.image)
  const tags = [
    `<meta property="og:type" content="${m.type}" />`,
    `<meta property="og:url" content="${u}" />`,
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    `<meta property="og:image" content="${i}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${t}" />`,
    `<meta name="twitter:description" content="${d}" />`,
    `<meta name="twitter:image" content="${i}" />`,
    `<link rel="canonical" href="${u}" />`,
    `<script type="application/ld+json">${JSON.stringify(m.ld).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ')
  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${t}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${d}" />`)
    .replace(/<meta property="og:(type|title|description|image|image:width|image:height|url)"[^>]*>\s*/g, '')
    .replace(/<meta name="twitter:card"[^>]*>\s*/g, '')
    .replace('</head>', `    ${tags}\n  </head>`)
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const type = String(req.query.type ?? '')
  const slug = String(req.query.slug ?? '')
  const site = (process.env.SITE_URL || process.env.VITE_SITE_URL || 'https://digitaldynastyventures.com').replace(/\/$/, '')
  let html: string
  try {
    html = await baseHtml(req)
  } catch {
    return res.status(502).send('Temporarily unavailable')
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8')

  let status = 200
  if (dbConfigured() && /^[a-z0-9-]{1,80}$/.test(slug) && (type === 'journal' || type === 'work')) {
    try {
      const sql = (await getSql())!
      if (type === 'journal') {
        const [p] = await sql`select slug, title, excerpt, cover_url, seo_title, seo_description, og_image_url, published_at, updated_at from posts where slug = ${slug} and status = 'published' and published_at <= now()`
        if (p) {
          const image = p.og_image_url || (String(p.cover_url ?? '').startsWith('http') ? p.cover_url : `${site}/brand/og-image.png`)
          const title = `${p.seo_title || p.title} · Digital Dynasty Ventures`
          const description = clip(p.seo_description || p.excerpt || '', 200)
          html = inject(html, {
            title, description, url: `${site}/journal/${p.slug}`, image, type: 'article',
            ld: { '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description, image, datePublished: p.published_at, dateModified: p.updated_at, author: { '@type': 'Organization', name: 'Digital Dynasty Ventures' }, publisher: { '@type': 'Organization', name: 'Digital Dynasty Ventures' }, mainEntityOfPage: `${site}/journal/${p.slug}` },
          })
        } else status = 404
      } else {
        const [p] = await sql`select slug, title, summary, cover_url, seo_title, seo_description, og_image_url, live_url from projects where slug = ${slug} and published = true and status in ('completed','ongoing')`
        if (p) {
          const image = p.og_image_url || (String(p.cover_url ?? '').startsWith('http') ? p.cover_url : `${site}/brand/og-image.png`)
          const title = `${p.seo_title || p.title} · Digital Dynasty Ventures`
          const description = clip(p.seo_description || p.summary || '', 200)
          html = inject(html, {
            title, description, url: `${site}/work/${p.slug}`, image, type: 'website',
            ld: { '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.title, description, image, creator: { '@type': 'Organization', name: 'Digital Dynasty Ventures' }, ...(p.live_url ? { url: p.live_url } : {}) },
          })
        } else status = 404
      }
    } catch (e) {
      console.error('page: lookup failed', (e as Error).message)
    }
  }
  res.setHeader('Cache-Control', status === 200 ? 'public, s-maxage=300, stale-while-revalidate=3600' : 'public, s-maxage=30')
  return res.status(status).send(html)
}
