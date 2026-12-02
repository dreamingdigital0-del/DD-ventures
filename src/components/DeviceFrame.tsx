import React from 'react'

/** Desktop presentation: browser chrome around a real screenshot. */
export function BrowserFrame({ src, alt, url }: { src: string; alt: string; url?: string }) {
  return (
    <figure className="overflow-hidden rounded-md border border-line-strong bg-graphite shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]">
      <div className="flex items-center gap-3 border-b border-line bg-onyx px-4 py-3">
        <span className="flex gap-1.5" aria-hidden>
          <i className="h-2.5 w-2.5 rounded-full bg-ivory/20" />
          <i className="h-2.5 w-2.5 rounded-full bg-ivory/20" />
          <i className="h-2.5 w-2.5 rounded-full bg-ivory/20" />
        </span>
        {url && <span className="truncate rounded-full bg-obsidian/60 px-3 py-1 text-[11px] text-muted">{url.replace(/^https?:\/\//, '')}</span>}
      </div>
      <img src={src} alt={alt} loading="lazy" decoding="async" className="block w-full" />
    </figure>
  )
}

/** Mobile presentation: device bezel around a real screenshot. */
export function PhoneFrame({ src, alt }: { src: string; alt: string }) {
  return (
    <figure className="mx-auto w-full max-w-[280px] rounded-[36px] border border-line-strong bg-onyx p-2.5 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]">
      <img src={src} alt={alt} loading="lazy" decoding="async" className="block w-full rounded-[28px]" />
    </figure>
  )
}
