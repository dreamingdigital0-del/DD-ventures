import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowDown, ArrowUp, Trash2, Upload } from 'lucide-react'
import { Btn, Field, Notice, PageHeader, TagInput, Toggle, fieldCls } from '../ui'
import { useAsync } from '../hooks'
import { getProject, listCategories, saveProject, uploadMedia } from '../api'
import { emptyProject, slugify, type MediaKind, type Project } from '@/lib/types'

export default function ProjectEditor() {
  const { id } = useParams()
  const nav = useNavigate()
  const isNew = !id
  const cats = useAsync(listCategories)
  const loaded = useAsync(async () => (id ? getProject(id) : emptyProject()), [id])
  const [p, setP] = useState<Project>(emptyProject())
  const [slugTouched, setSlugTouched] = useState(false)
  const [busy, setBusy] = useState<string>('')
  const [msg, setMsg] = useState<{ tone: 'error' | 'success'; text: string } | null>(null)
  const [dirty, setDirty] = useState(false)
  const objectivesText = p.objectives.join('\n')

  useEffect(() => {
    if (loaded.data) {
      setP(loaded.data)
      setSlugTouched(!isNew)
      setDirty(false)
    }
  }, [loaded.data, isNew])
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => dirty && (e.preventDefault(), (e.returnValue = ''))
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  const set = <K extends keyof Project>(k: K, v: Project[K]) => {
    setP((x) => ({ ...x, [k]: v }))
    setDirty(true)
  }
  const canPublish = p.status === 'completed' || p.status === 'ongoing'

  const upload = async (file: File, then: (url: string) => void, label: string) => {
    setBusy(label)
    setMsg(null)
    try {
      then(await uploadMedia(file, p.slug ? `projects/${p.slug}` : 'projects'))
    } catch (e) {
      setMsg({ tone: 'error', text: e instanceof Error ? e.message : 'Upload failed.' })
    } finally {
      setBusy('')
    }
  }

  const save = async (publish?: boolean) => {
    setMsg(null)
    const slug = p.slug || slugify(p.title)
    if (!p.title.trim()) return setMsg({ tone: 'error', text: 'Give the project a title.' })
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return setMsg({ tone: 'error', text: 'The URL slug may only use lowercase letters, numbers and hyphens.' })
    if (p.liveUrl && !/^https?:\/\//i.test(p.liveUrl)) return setMsg({ tone: 'error', text: 'The live URL must start with http:// or https://.' })
    const next: Project = { ...p, slug, published: publish ?? (canPublish ? p.published : false) }
    if (next.published && !canPublish) return setMsg({ tone: 'error', text: 'Only completed or in-progress projects can be published.' })
    if (next.published && !next.summary.trim()) return setMsg({ tone: 'error', text: 'Add a short summary before publishing.' })
    setBusy('save')
    try {
      const saved = await saveProject(next)
      setP(saved)
      setDirty(false)
      setMsg({ tone: 'success', text: saved.published ? 'Saved and live on the website.' : 'Saved.' })
      if (isNew) nav(`/studio/projects/${saved.id}`, { replace: true })
    } catch (e) {
      setMsg({ tone: 'error', text: e instanceof Error ? e.message : 'Could not save.' })
    } finally {
      setBusy('')
    }
  }

  const move = (i: number, d: -1 | 1) => {
    const g = [...p.gallery]
    const j = i + d
    if (j < 0 || j >= g.length) return
    ;[g[i], g[j]] = [g[j], g[i]]
    set('gallery', g)
  }

  const coverRef = useRef<HTMLInputElement>(null)
  const galRef = useRef<HTMLInputElement>(null)
  const vidRef = useRef<HTMLInputElement>(null)
  const ogRef = useRef<HTMLInputElement>(null)

  if (loaded.loading) return <p className="text-sm text-muted" role="status">Loading…</p>
  if (!isNew && !loaded.data) return <Notice tone="error">That project could not be found. <Link className="underline" to="/studio/projects">Back to projects</Link></Notice>

  const section = 'space-y-5 rounded-md border border-line p-6'
  const h2 = 'font-serif text-2xl'

  return (
    <div className="max-w-4xl space-y-8 pb-24">
      <PageHeader
        title={isNew ? 'Add project' : p.title || 'Edit project'}
        description="Everything on the public case-study page is controlled here."
        actions={
          <>
            {!isNew && <Link to={`/studio/preview/${p.id}`} target="_blank"><Btn>Preview</Btn></Link>}
            <Btn onClick={() => save()} disabled={!!busy}>{busy === 'save' ? 'Saving…' : 'Save'}</Btn>
            <Btn variant="primary" onClick={() => save(true)} disabled={!!busy || !canPublish} title={canPublish ? '' : 'Set status to Completed or Ongoing first'}>Save &amp; publish</Btn>
          </>
        }
      />
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      {loaded.error && <Notice tone="error">{loaded.error}</Notice>}

      <section className={section}>
        <h2 className={h2}>Basics</h2>
        <Field label="Title" htmlFor="title"><input id="title" className={fieldCls} value={p.title} onChange={(e) => { set('title', e.target.value); if (!slugTouched) set('slug', slugify(e.target.value)) }} /></Field>
        <Field label="URL slug" hint={`Public address: /work/${p.slug || '…'}`} htmlFor="slug"><input id="slug" className={fieldCls} value={p.slug} onChange={(e) => { setSlugTouched(true); set('slug', slugify(e.target.value)) }} /></Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Client" htmlFor="client"><input id="client" className={fieldCls} value={p.client ?? ''} onChange={(e) => set('client', e.target.value)} /></Field>
          <Field label="Year" htmlFor="year"><input id="year" className={fieldCls} inputMode="numeric" maxLength={4} value={p.year ?? ''} onChange={(e) => set('year', e.target.value)} /></Field>
          <Field label="Category" htmlFor="category">
            <select id="category" className={fieldCls} value={p.category} onChange={(e) => set('category', e.target.value)}>
              {(cats.data ?? []).map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </Field>
          <Field label="Status" htmlFor="status">
            <select id="status" className={fieldCls} value={p.status} onChange={(e) => { const s = e.target.value as Project['status']; set('status', s); if (s === 'draft' || s === 'archived') set('published', false) }}>
              <option value="draft">Draft</option><option value="ongoing">Ongoing</option><option value="completed">Completed</option><option value="archived">Archived</option>
            </select>
          </Field>
        </div>
        <Field label="Short summary" hint={`${p.summary.length}/200 — shown on cards`} htmlFor="summary"><textarea id="summary" rows={2} maxLength={200} className={fieldCls} value={p.summary} onChange={(e) => set('summary', e.target.value)} /></Field>
        <div className="flex flex-wrap items-center gap-8 pt-2">
          <label className="flex items-center gap-3 text-sm"><Toggle label="Published" on={p.published} disabled={!canPublish} onChange={(v) => set('published', v)} /> Published</label>
          <label className="flex items-center gap-3 text-sm"><Toggle label="Featured on home page" on={p.featured} onChange={(v) => set('featured', v)} /> Featured</label>
          <label className="flex items-center gap-3 text-sm">Order <input aria-label="Sort order" type="number" className={`${fieldCls} w-24`} value={p.sort} onChange={(e) => set('sort', Number(e.target.value) || 0)} /></label>
        </div>
        {!canPublish && <p className="text-xs text-muted">Drafts and archived projects are never public. Set the status to Completed or Ongoing to publish.</p>}
      </section>

      <section className={section}>
        <h2 className={h2}>Story</h2>
        <Field label="Overview" hint="Describe only what the project is and what you did." htmlFor="overview"><textarea id="overview" rows={5} className={fieldCls} value={p.overview ?? ''} onChange={(e) => set('overview', e.target.value)} /></Field>
        <Field label="The brief" htmlFor="challenge"><textarea id="challenge" rows={4} className={fieldCls} value={p.challenge ?? ''} onChange={(e) => set('challenge', e.target.value)} /></Field>
        <Field label="Objectives" hint="One per line" htmlFor="objectives"><textarea id="objectives" rows={4} className={fieldCls} value={objectivesText} onChange={(e) => set('objectives', e.target.value.split('\n'))} onBlur={() => set('objectives', p.objectives.map((s) => s.trim()).filter(Boolean))} /></Field>
        <Field label="Services we provided" hint="Press Enter or comma to add. Only list what is true."><TagInput label="Services" value={p.services} onChange={(v) => set('services', v)} placeholder="e.g. Design, Development" /></Field>
        <Field label="Technologies" hint="Only list what you have confirmed was used."><TagInput label="Technologies" value={p.technologies} onChange={(v) => set('technologies', v)} placeholder="e.g. WordPress, WooCommerce" /></Field>
        <Field label="Live website URL" hint="Leave empty if the site is offline." htmlFor="live"><input id="live" className={fieldCls} inputMode="url" placeholder="https://" value={p.liveUrl ?? ''} onChange={(e) => set('liveUrl', e.target.value)} /></Field>
      </section>

      <section className={section}>
        <h2 className={h2}>Media</h2>
        <p className="text-sm text-muted">Images are resized and converted to WebP in your browser before upload. Use real screenshots.</p>

        <div>
          <p className="mb-2 text-[13px]">Cover image</p>
          <div className="flex items-center gap-4">
            {p.cover ? <img src={p.cover} alt="Cover preview" className="h-24 w-36 rounded-sm object-cover object-top" /> : <span className="flex h-24 w-36 items-center justify-center rounded-sm bg-graphite text-xs text-muted">No cover</span>}
            <input ref={coverRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) upload(f, (u) => set('cover', u), 'cover') }} />
            <Btn onClick={() => coverRef.current?.click()} disabled={!!busy}><Upload size={14} />{busy === 'cover' ? 'Uploading…' : 'Upload'}</Btn>
            {p.cover && <Btn variant="ghost" onClick={() => set('cover', undefined)}>Remove</Btn>}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between"><p className="text-[13px]">Gallery</p>
            <input ref={galRef} type="file" accept="image/*" multiple hidden onChange={async (e) => { const fs = Array.from(e.target.files ?? []); e.target.value = ''; for (const f of fs) await upload(f, (u) => setP((x) => ({ ...x, gallery: [...x.gallery, { src: u, kind: 'desktop' }] })), 'gallery'); setDirty(true) }} />
            <Btn size="sm" onClick={() => galRef.current?.click()} disabled={!!busy}><Upload size={13} />{busy === 'gallery' ? 'Uploading…' : 'Add images'}</Btn>
          </div>
          {p.gallery.length === 0 ? <p className="text-sm text-muted">No images yet. Mark each as desktop, mobile or detail so the case study shows them in the right device frame.</p> : (
            <ul className="space-y-3">
              {p.gallery.map((m, i) => (
                <li key={m.src} className="flex flex-wrap items-center gap-3 rounded-md border border-line p-3">
                  <img src={m.src} alt="" className="h-16 w-24 rounded-sm object-cover object-top" />
                  <select aria-label="Image type" className={`${fieldCls} w-32`} value={m.kind} onChange={(e) => set('gallery', p.gallery.map((x, j) => (j === i ? { ...x, kind: e.target.value as MediaKind } : x)))}>
                    <option value="desktop">Desktop</option><option value="mobile">Mobile</option><option value="detail">Detail</option>
                  </select>
                  <input aria-label="Caption" placeholder="Caption (optional)" className={`${fieldCls} min-w-[10rem] flex-1`} value={m.caption ?? ''} onChange={(e) => set('gallery', p.gallery.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)))} />
                  <span className="flex gap-1">
                    <Btn size="sm" variant="ghost" aria-label="Move up" onClick={() => move(i, -1)} disabled={i === 0}><ArrowUp size={14} /></Btn>
                    <Btn size="sm" variant="ghost" aria-label="Move down" onClick={() => move(i, 1)} disabled={i === p.gallery.length - 1}><ArrowDown size={14} /></Btn>
                    <Btn size="sm" variant="ghost" aria-label="Remove image" onClick={() => set('gallery', p.gallery.filter((_, j) => j !== i))}><Trash2 size={14} /></Btn>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <p className="mb-2 text-[13px]">Video (optional)</p>
          <div className="flex flex-wrap items-center gap-3">
            <input aria-label="Video URL" className={`${fieldCls} min-w-[14rem] flex-1`} placeholder="Paste a link, or upload MP4/WebM under 50 MB" value={p.video ?? ''} onChange={(e) => set('video', e.target.value)} />
            <input ref={vidRef} type="file" accept="video/mp4,video/webm" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) upload(f, (u) => set('video', u), 'video') }} />
            <Btn onClick={() => vidRef.current?.click()} disabled={!!busy}><Upload size={14} />{busy === 'video' ? 'Uploading…' : 'Upload video'}</Btn>
          </div>
        </div>
      </section>

      <section className={section}>
        <h2 className={h2}>Search &amp; sharing</h2>
        <Field label="SEO title" hint={`${(p.seoTitle ?? '').length}/60 — defaults to the project title`} htmlFor="seot"><input id="seot" className={fieldCls} maxLength={70} value={p.seoTitle ?? ''} onChange={(e) => set('seoTitle', e.target.value)} /></Field>
        <Field label="SEO description" hint={`${(p.seoDescription ?? '').length}/160 — defaults to the summary`} htmlFor="seod"><textarea id="seod" rows={2} maxLength={180} className={fieldCls} value={p.seoDescription ?? ''} onChange={(e) => set('seoDescription', e.target.value)} /></Field>
        <div className="flex items-center gap-3">
          <input aria-label="Social image URL" className={`${fieldCls} flex-1`} placeholder="Social sharing image URL (1200×630 recommended)" value={p.ogImage ?? ''} onChange={(e) => set('ogImage', e.target.value)} />
          <input ref={ogRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) upload(f, (u) => set('ogImage', u), 'og') }} />
          <Btn onClick={() => ogRef.current?.click()} disabled={!!busy}><Upload size={14} />{busy === 'og' ? 'Uploading…' : 'Upload'}</Btn>
        </div>
      </section>
    </div>
  )
}
