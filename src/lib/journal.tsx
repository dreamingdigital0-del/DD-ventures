import { useEffect, useState } from 'react'
import { rowToPost, type Post, type PostRow } from './types'
import { showDemo } from './demo'

const DEMO: Post[] = [
  {
    id: 'demo-post',
    slug: 'sample-article',
    title: 'Sample article',
    excerpt: 'Placeholder article for layout preview. Write real posts from the studio admin.',
    content: '## A sample heading\n\nThis is a placeholder paragraph so you can preview how a Journal article reads. **Bold**, *italic* and [links](/contact) work.\n\n- First point\n- Second point\n\n> A short pull quote.',
    tags: ['Sample'],
    status: 'published',
    publishedAt: new Date().toISOString(),
    demo: true,
  },
]

type ListState = { posts: Post[]; loading: boolean; error: boolean }

/** Published posts (without body) for lists. */
export function usePosts(): ListState {
  const [s, setS] = useState<ListState>({ posts: [], loading: true, error: false })
  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const r = await fetch('/api/public?posts=1', { headers: { Accept: 'application/json' } })
        if (r.status === 503) return alive && setS({ posts: [], loading: false, error: false })
        if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) throw new Error('x')
        const d = (await r.json()) as { posts: PostRow[] }
        alive && setS({ posts: d.posts.map(rowToPost), loading: false, error: false })
      } catch {
        alive && setS(showDemo() ? { posts: DEMO, loading: false, error: false } : { posts: [], loading: false, error: true })
      }
    })()
    return () => {
      alive = false
    }
  }, [])
  return s
}

/** One published post with its body. */
export function usePost(slug?: string): { post?: Post; loading: boolean; notFound: boolean } {
  const [s, setS] = useState<{ post?: Post; loading: boolean; notFound: boolean }>({ loading: true, notFound: false })
  useEffect(() => {
    let alive = true
    setS({ loading: true, notFound: false })
    ;(async () => {
      try {
        const r = await fetch(`/api/public?post=${encodeURIComponent(slug ?? '')}`, { headers: { Accept: 'application/json' } })
        if (r.status === 404) return alive && setS({ loading: false, notFound: true })
        if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) throw new Error('x')
        const d = (await r.json()) as { post: PostRow }
        alive && setS({ post: rowToPost(d.post), loading: false, notFound: false })
      } catch {
        const demo = showDemo() ? DEMO.find((p) => p.slug === slug) : undefined
        alive && setS(demo ? { post: demo, loading: false, notFound: false } : { loading: false, notFound: true })
      }
    })()
    return () => {
      alive = false
    }
  }, [slug])
  return s
}

export const fmtLong = (iso?: string) => (iso ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso)) : '')
