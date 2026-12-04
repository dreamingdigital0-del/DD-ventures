import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Trash2 } from 'lucide-react'
import { Btn, Notice, PageHeader, fmtDate } from '../ui'
import { useAsync } from '../hooks'
import { deletePost, listPosts } from '../api'

export default function Journal() {
  const { data, error, loading, reload } = useAsync(listPosts)
  const [msg, setMsg] = useState('')
  const [del, setDel] = useState<string | null>(null)
  return (
    <div className="space-y-8">
      <PageHeader title="Journal" description="Articles for the public Journal. Published posts appear on the site and in the sitemap." actions={<Link to="/studio/journal/new"><Btn variant="primary">New post</Btn></Link>} />
      {(error || msg) && <Notice tone="error">{error || msg}</Notice>}
      {loading ? <p className="text-sm text-muted" role="status">Loading…</p> : !data?.length ? (
        <p className="text-sm text-muted">No posts yet. Use “New post” to write the first one.</p>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {data.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-4 py-4">
              <div className="min-w-0">
                <Link to={`/studio/journal/${p.id}`} className="block truncate hover:text-gold">{p.title}</Link>
                <span className="text-xs text-muted">{p.status === 'published' ? `Published ${fmtDate(p.publishedAt)}` : 'Draft'}{p.tags.length ? ` · ${p.tags.join(', ')}` : ''}</span>
              </div>
              <span className="flex shrink-0 gap-1">
                <Link to={`/studio/journal/${p.id}`} aria-label={`Edit ${p.title}`} className="rounded p-2 text-muted hover:bg-ivory/5 hover:text-ivory"><Pencil size={15} /></Link>
                <button aria-label={`Delete ${p.title}`} onClick={() => setDel(p.id)} className="rounded p-2 text-muted hover:bg-ivory/5 hover:text-danger"><Trash2 size={15} /></button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {del && (
        <div role="alertdialog" aria-modal="true" aria-label="Delete post" className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 p-6">
          <div className="w-full max-w-md rounded-md border border-line-strong bg-graphite p-6">
            <h2 className="font-serif text-3xl">Delete this post?</h2>
            <p className="mt-3 text-sm text-muted">This removes it permanently. To hide it instead, set it back to Draft.</p>
            <div className="mt-6 flex justify-end gap-2"><Btn onClick={() => setDel(null)}>Cancel</Btn><Btn variant="danger" onClick={async () => { const id = del; setDel(null); try { await deletePost(id); reload() } catch (e) { setMsg(e instanceof Error ? e.message : 'Failed.') } }}>Delete</Btn></div>
          </div>
        </div>
      )}
    </div>
  )
}
