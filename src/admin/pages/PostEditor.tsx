import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Upload } from 'lucide-react'
import { Btn, Field, Notice, PageHeader, TagInput, fieldCls } from '../ui'
import { useAsync } from '../hooks'
import { getPost, savePost, uploadMedia } from '../api'
import { Markdown } from '@/components/Markdown'
import { emptyPost, slugify, type Post } from '@/lib/types'

const toLocal = (iso?: string) => (iso ? new Date(new Date(iso).getTime() - new Date(iso).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '')

export default function PostEditor() {
  const { id } = useParams()
  const nav = useNavigate()
  const isNew = !id
  const loaded = useAsync(async () => (id ? getPost(id) : emptyPost()), [id])
  const [p, setP] = useState<Post>(emptyPost())
  const [slugTouched, setSlugTouched] = useState(false)
  const [tab, setTab] = useState<'write' | 'preview'>('write')
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState<{ tone: 'error' | 'success'; text: string } | null>(null)
  const [dirty, setDirty] = useState(false)
  const coverRef = useRef<HTMLInputElement>(null)
  const imgRef = useRef<HTMLInputElement>(null)
  const area = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (loaded.data) { setP(loaded.data); setSlugTouched(!isNew); setDirty(false) }
  }, [loaded.data, isNew])
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => dirty && (e.preventDefault(), (e.returnValue = ''))
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  const set = <K extends keyof Post>(k: K, v: Post[K]) => { setP((x) => ({ ...x, [k]: v })); setDirty(true) }

  const upload = async (file: File, then: (url: string) => void, label: string) => {
    setBusy(label); setMsg(null)
    try { then(await uploadMedia(file, 'journal')) } catch (e) { setMsg({ tone: 'error', text: e instanceof Error ? e.message : 'Upload failed.' }) } finally { setBusy('') }
  }
  const insertAtCursor = (text: string) => {
    const el = area.current
    const pos = el?.selectionStart ?? p.content.length
    set('content', p.content.slice(0, pos) + text + p.content.slice(pos))
  }

  const save = async (status: Post['status']) => {
    setMsg(null)
    const slug = p.slug || slugify(p.title)
    if (!p.title.trim()) return setMsg({ tone: 'error', text: 'Give the post a title.' })
    if (status === 'published' && (!p.excerpt.trim() || p.content.trim().length < 200)) return setMsg({ tone: 'error', text: 'Before publishing, add a short summary and write at least a few paragraphs.' })
    setBusy('save')
    try {
      const saved = await savePost({ ...p, slug, status, publishedAt: status === 'published' ? p.publishedAt || new Date().toISOString() : p.publishedAt })
      setP(saved); setDirty(false)
      setMsg({ tone: 'success', text: status === 'published' ? 'Saved and published.' : 'Saved as draft.' })
      if (isNew) nav(`/studio/journal/${saved.id}`, { replace: true })
    } catch (e) {
      setMsg({ tone: 'error', text: e instanceof Error ? e.message : 'Could not save.' })
    } finally { setBusy('') }
  }

  if (loaded.loading) return <p className="text-sm text-muted" role="status">Loading…</p>
  if (!isNew && !loaded.data) return <Notice tone="error">That post could not be found. <Link className="underline" to="/studio/journal">Back to the Journal</Link></Notice>
  const section = 'space-y-5 rounded-md border border-line p-6'

  return (
    <div className="max-w-4xl space-y-8 pb-24">
      <PageHeader
        title={isNew ? 'New post' : p.title || 'Edit post'}
        description="Write in Markdown. Use # for headings, - for lists, **bold**, *italic*, [text](link) and ![alt](image link)."
        actions={<>
          {p.status === 'published' && p.slug && <a href={`/journal/${p.slug}`} target="_blank" rel="noreferrer"><Btn>View live</Btn></a>}
          <Btn onClick={() => save('draft')} disabled={!!busy}>{busy === 'save' ? 'Saving…' : p.status === 'published' ? 'Unpublish (save as draft)' : 'Save draft'}</Btn>
          <Btn variant="primary" onClick={() => save('published')} disabled={!!busy}>{p.status === 'published' ? 'Update' : 'Publish'}</Btn>
        </>}
      />
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      {loaded.error && <Notice tone="error">{loaded.error}</Notice>}

      <section className={section}>
        <Field label="Title" htmlFor="t"><input id="t" className={fieldCls} value={p.title} onChange={(e) => { set('title', e.target.value); if (!slugTouched) set('slug', slugify(e.target.value)) }} /></Field>
        <Field label="URL slug" hint={`Public address: /journal/${p.slug || '…'}`} htmlFor="s"><input id="s" className={fieldCls} value={p.slug} onChange={(e) => { setSlugTouched(true); set('slug', slugify(e.target.value)) }} /></Field>
        <Field label="Summary" hint={`${p.excerpt.length}/300 — shown in lists and search results`} htmlFor="e"><textarea id="e" rows={2} maxLength={300} className={fieldCls} value={p.excerpt} onChange={(e) => set('excerpt', e.target.value)} /></Field>
        <Field label="Topics" hint="Press Enter or comma to add (up to 8)."><TagInput label="Topics" value={p.tags} onChange={(v) => set('tags', v)} placeholder="e.g. WordPress, Design" /></Field>
        {p.status === 'published' && (
          <Field label="Publish date" htmlFor="d"><input id="d" type="datetime-local" className={`${fieldCls} w-64`} value={toLocal(p.publishedAt)} onChange={(e) => set('publishedAt', e.target.value ? new Date(e.target.value).toISOString() : undefined)} /></Field>
        )}
        <div>
          <p className="mb-2 text-[13px]">Cover image</p>
          <div className="flex items-center gap-4">
            {p.cover ? <img src={p.cover} alt="Cover preview" className="h-24 w-36 rounded-sm object-cover" /> : <span className="flex h-24 w-36 items-center justify-center rounded-sm bg-graphite text-xs text-muted">No cover</span>}
            <input ref={coverRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) upload(f, (u) => set('cover', u), 'cover') }} />
            <Btn onClick={() => coverRef.current?.click()} disabled={!!busy}><Upload size={14} />{busy === 'cover' ? 'Uploading…' : 'Upload'}</Btn>
            {p.cover && <Btn variant="ghost" onClick={() => set('cover', undefined)}>Remove</Btn>}
          </div>
        </div>
      </section>

      <section className={section}>
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5" role="tablist">
            {(['write', 'preview'] as const).map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-full px-4 py-1.5 text-xs capitalize ${tab === t ? 'bg-ivory text-obsidian' : 'border border-line-strong text-muted hover:text-ivory'}`}>{t}</button>)}
          </div>
          <div>
            <input ref={imgRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) upload(f, (u) => insertAtCursor(`\n\n![Describe the image](${u})\n\n`), 'img') }} />
            <Btn size="sm" onClick={() => imgRef.current?.click()} disabled={!!busy || tab !== 'write'}><Upload size={13} />{busy === 'img' ? 'Uploading…' : 'Insert image'}</Btn>
          </div>
        </div>
        {tab === 'write' ? (
          <textarea ref={area} aria-label="Article body (Markdown)" rows={24} className={`${fieldCls} font-mono text-[13px] leading-relaxed`} value={p.content} onChange={(e) => set('content', e.target.value)} placeholder={'## A heading\n\nWrite the article here…'} />
        ) : (
          <div className="rounded-md border border-line bg-obsidian p-6">{p.content.trim() ? <Markdown source={p.content} /> : <p className="text-sm text-muted">Nothing to preview yet.</p>}</div>
        )}
        <p className="text-xs text-muted">{p.content.trim().split(/\s+/).filter(Boolean).length} words</p>
      </section>

      <section className={section}>
        <h2 className="font-serif text-2xl">Search &amp; sharing</h2>
        <Field label="SEO title" hint={`${(p.seoTitle ?? '').length}/60 — defaults to the post title`} htmlFor="st"><input id="st" className={fieldCls} maxLength={70} value={p.seoTitle ?? ''} onChange={(e) => set('seoTitle', e.target.value)} /></Field>
        <Field label="SEO description" hint={`${(p.seoDescription ?? '').length}/160 — defaults to the summary`} htmlFor="sd"><textarea id="sd" rows={2} maxLength={180} className={fieldCls} value={p.seoDescription ?? ''} onChange={(e) => set('seoDescription', e.target.value)} /></Field>
      </section>
    </div>
  )
}
