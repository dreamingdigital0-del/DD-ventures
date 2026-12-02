import { useEffect } from 'react'

export const SITE = {
  name: 'Digital Dynasty Ventures',
  url: (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '') || 'https://digitaldynastyventures.com',
  tagline: 'Digital experiences, built with intention.',
  description:
    'Digital Dynasty Ventures is a digital studio designing and building websites, e-commerce, web applications and cinematic digital experiences.',
}

type Seo = { title?: string; description?: string; path?: string; image?: string; noindex?: boolean; jsonLd?: object }

function setMeta(sel: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(sel)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

/** Lightweight per-route head management (no extra dependency). */
export function useSeo({ title, description = SITE.description, path = '', image, noindex, jsonLd }: Seo) {
  useEffect(() => {
    const full = title ? `${title} · ${SITE.name}` : `${SITE.name} — ${SITE.tagline}`
    document.title = full
    const url = SITE.url + path
    const img = image || `${SITE.url}/brand/og-image.png`
    setMeta('meta[name="description"]', 'name', 'description', description)
    setMeta('meta[property="og:title"]', 'property', 'og:title', full)
    setMeta('meta[property="og:description"]', 'property', 'og:description', description)
    setMeta('meta[property="og:url"]', 'property', 'og:url', url)
    setMeta('meta[property="og:image"]', 'property', 'og:image', img)
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', full)
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description)
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', img)
    setMeta('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow')
    let canon = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canon) {
      canon = document.createElement('link')
      canon.rel = 'canonical'
      document.head.appendChild(canon)
    }
    canon.href = url
    const id = 'ddv-jsonld'
    document.getElementById(id)?.remove()
    if (jsonLd) {
      const s = document.createElement('script')
      s.type = 'application/ld+json'
      s.id = id
      s.text = JSON.stringify(jsonLd)
      document.head.appendChild(s)
    }
    return () => document.getElementById(id)?.remove()
  }, [title, description, path, image, noindex, jsonLd])
}
