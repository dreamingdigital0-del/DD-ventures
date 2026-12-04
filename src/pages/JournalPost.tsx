import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Page } from '@/components/Page'
import { Markdown } from '@/components/Markdown'
import { fmtLong, usePost } from '@/lib/journal'
import { readingMinutes, type Post } from '@/lib/types'
import { SITE } from '@/lib/seo'
import NotFound from './NotFound'

export default function JournalPost({ preview }: { preview?: Post } = {}) {
  const { slug } = useParams()
  const fetched = usePost(preview ? undefined : slug)
  const post = preview ?? fetched.post

  if (!preview && fetched.loading) {
    return <Page title="Journal" path={`/journal/${slug}`}><div className="mx-auto max-w-3xl px-5 py-32" aria-busy="true"><div className="h-14 w-3/4 animate-pulse rounded bg-graphite motion-reduce:animate-none" /></div></Page>
  }
  if (!post) return <NotFound />

  return (
    <Page
      title={post.seoTitle || post.title}
      description={post.seoDescription || post.excerpt}
      image={post.ogImage || (post.cover?.startsWith('http') ? post.cover : undefined)}
      path={`/journal/${post.slug}`}
      noindex={post.demo || !!preview}
      jsonLd={{
        '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: post.excerpt,
        ...(post.cover?.startsWith('http') ? { image: post.cover } : {}),
        datePublished: post.publishedAt, dateModified: post.updatedAt ?? post.publishedAt,
        author: { '@type': 'Organization', name: SITE.name }, publisher: { '@type': 'Organization', name: SITE.name },
        mainEntityOfPage: `${SITE.url}/journal/${post.slug}`,
      }}
    >
      <article className="mx-auto max-w-3xl px-5 pt-12 pb-24 sm:px-8 lg:pt-20">
        <Link to="/journal" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ivory"><ArrowLeft size={16} /> The Journal</Link>
        <p className="mt-10 text-xs text-gold">{post.tags.join(' · ') || 'Journal'}</p>
        <h1 className="mt-4 font-serif text-5xl leading-[1] sm:text-7xl">{post.title}</h1>
        {post.excerpt && <p className="mt-6 text-xl leading-relaxed text-ivory/75">{post.excerpt}</p>}
        <p className="mt-8 border-t border-line pt-5 text-xs text-muted">{fmtLong(post.publishedAt)}{post.publishedAt ? ' · ' : ''}{readingMinutes(post.content)} min read · Digital Dynasty Ventures</p>
        {post.cover && <img src={post.cover} alt="" className="mt-10 w-full rounded-sm" decoding="async" />}
        <div className="mt-6"><Markdown source={post.content} /></div>
        <div className="mt-20 border-t border-line pt-10">
          <p className="font-serif text-3xl">Have a project in mind?</p>
          <Link to="/contact" className="group mt-6 inline-flex items-center gap-3 rounded-full bg-ivory px-7 py-4 text-sm font-medium text-obsidian hover:bg-gold-soft">Start a project <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" /></Link>
        </div>
      </article>
    </Page>
  )
}
