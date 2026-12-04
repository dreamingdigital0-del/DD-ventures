import React, { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { Page } from '@/components/Page'
import { Reveal } from '@/components/Reveal'
import { Plate } from '@/components/Plate'
import { fmtLong, usePosts } from '@/lib/journal'
import { readingMinutes } from '@/lib/types'

export default function Journal() {
  const { posts, loading, error } = usePosts()
  const [params, setParams] = useSearchParams()
  const tag = params.get('tag') ?? ''
  const tags = useMemo(() => [...new Set(posts.flatMap((p) => p.tags))].sort(), [posts])
  const shown = tag ? posts.filter((p) => p.tags.includes(tag)) : posts

  const chip = (on: boolean) => `rounded-full border px-4 py-2 text-[13px] transition-colors duration-200 ${on ? 'border-gold bg-gold/10 text-gold' : 'border-line-strong text-muted hover:border-ivory/40 hover:text-ivory'}`

  return (
    <Page title="Journal" description="Notes from Digital Dynasty Ventures on web design, development, WordPress and building better websites." path="/journal">
      <section className="mx-auto max-w-[1440px] px-5 pt-16 sm:px-8 lg:px-12 lg:pt-24">
        <h1 className="font-serif text-6xl leading-[0.92] sm:text-8xl lg:text-[132px]">The Journal</h1>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-ivory/75">Notes on web design, development and building websites that work.</p>
        {tags.length > 0 && (
          <div className="mt-14 flex flex-wrap gap-2 border-t border-line pt-8" role="group" aria-label="Filter by topic">
            <button className={chip(!tag)} aria-pressed={!tag} onClick={() => setParams({}, { replace: true })}>All</button>
            {tags.map((t) => <button key={t} className={chip(tag === t)} aria-pressed={tag === t} onClick={() => setParams({ tag: t }, { replace: true })}>{t}</button>)}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24" aria-live="polite">
        {loading ? (
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>{[0, 1, 2].map((i) => <div key={i} className="aspect-[4/3] animate-pulse rounded-sm bg-graphite motion-reduce:animate-none" />)}</div>
        ) : error ? (
          <p className="text-muted">The Journal could not be loaded right now. Please refresh the page.</p>
        ) : shown.length === 0 ? (
          <p className="max-w-lg font-serif text-3xl leading-snug text-ivory/80">{posts.length ? 'No articles under that topic yet.' : 'The first articles are on their way.'}</p>
        ) : (
          <div className="grid gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((p, i) => (
              <Reveal key={p.id} delay={Math.min(i, 5) * 0.04}>
                <Link to={`/journal/${p.slug}`} className="group flex h-full flex-col">
                  <div className="aspect-[4/3] overflow-hidden rounded-sm bg-graphite">
                    {p.cover ? <img src={p.cover} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 ease-[var(--ease-luxe)] group-hover:scale-[1.04]" /> : <Plate className="h-full w-full" />}
                  </div>
                  <p className="mt-5 text-xs text-gold">{p.tags[0] ?? 'Journal'} · {fmtLong(p.publishedAt)}</p>
                  <h2 className="mt-2 font-serif text-3xl leading-tight">{p.title}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{p.excerpt}</p>
                  <span className="mt-auto flex items-center gap-1 pt-5 text-[13px] text-ivory">Read article <ArrowUpRight size={14} /></span>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </Page>
  )
}
