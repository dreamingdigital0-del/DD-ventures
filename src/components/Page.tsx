import React from 'react'
import { SiteNav } from './SiteNav'
import { SiteFooter } from './SiteFooter'
import { useSeo } from '@/lib/seo'

type Props = { children: React.ReactNode; overlay?: boolean; title?: string; description?: string; path?: string; image?: string; noindex?: boolean; jsonLd?: object }

/** Shared page chrome: header, main landmark, footer, and per-route SEO. */
export function Page({ children, overlay, title, description, path, image, noindex, jsonLd }: Props) {
  useSeo({ title, description, path, image, noindex, jsonLd })
  return (
    <div className="relative min-h-screen bg-obsidian text-ivory">
      <SiteNav overlay={overlay} />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}
