import React, { useRef, useState } from 'react'
import { Btn, Notice, PageHeader } from '../ui'
import { listProjects, saveProject, uploadMedia } from '../api'
import type { Media, Project } from '@/lib/types'

type Plan = { project: Project; desktop?: File; mobile?: File }

/** Reads the `screens` folder made by the capture script (screens/<slug>/desktop-top.png, mobile-top.png). */
export default function Screenshots() {
  const input = useRef<HTMLInputElement>(null)
  const [plans, setPlans] = useState<Plan[]>([])
  const [unmatched, setUnmatched] = useState<string[]>([])
  const [log, setLog] = useState<{ tone: 'error' | 'success' | 'info'; text: string }[]>([])
  const [busy, setBusy] = useState(false)

  const choose = async (files: FileList | null) => {
    if (!files?.length) return
    const projects = await listProjects()
    const bySlug = new Map<string, { desktop?: File; mobile?: File }>()
    for (const f of Array.from(files)) {
      const parts = ((f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name).split('/')
      const name = parts.at(-1)!.toLowerCase()
      const slug = parts.length >= 2 ? parts.at(-2)! : ''
      if (!slug) continue
      const e = bySlug.get(slug) ?? {}
      if (name === 'desktop-top.png') e.desktop = f
      if (name === 'mobile-top.png') e.mobile = f
      bySlug.set(slug, e)
    }
    const found: Plan[] = []
    const missing: string[] = []
    for (const [slug, e] of bySlug) {
      const project = projects.find((p) => p.slug === slug)
      if (!project) { missing.push(slug); continue }
      if (e.desktop || e.mobile) found.push({ project, ...e })
    }
    setPlans(found)
    setUnmatched(missing)
    setLog([])
  }

  const run = async () => {
    setBusy(true)
    const out: typeof log = []
    for (const { project, desktop, mobile } of plans) {
      try {
        const gallery: Media[] = project.gallery.filter((m) => !(m.kind === 'desktop' && desktop) && !(m.kind === 'mobile' && mobile))
        let cover = project.cover
        if (desktop) {
          const url = await uploadMedia(desktop, `projects/${project.slug}`)
          gallery.unshift({ src: url, kind: 'desktop' })
          cover = url
        }
        if (mobile) gallery.push({ src: await uploadMedia(mobile, `projects/${project.slug}`), kind: 'mobile' })
        await saveProject({ ...project, cover, gallery })
        out.push({ tone: 'success', text: `${project.title}: screenshots added.` })
      } catch (e) {
        out.push({ tone: 'error', text: `${project.title}: ${e instanceof Error ? e.message : 'failed'}` })
      }
      setLog([...out])
    }
    setBusy(false)
  }

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader title="Screenshots" description="Import the whole `screens` folder from the capture script. Each project's desktop and mobile screenshots are uploaded, and the desktop one becomes its cover." />
      <input ref={input} type="file" hidden multiple {...({ webkitdirectory: '' } as object)} onChange={(e) => choose(e.target.files)} />
      <Btn variant="primary" onClick={() => input.current?.click()} disabled={busy}>Choose the screens folder</Btn>
      {plans.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-serif text-2xl">Ready to import</h2>
          <ul className="divide-y divide-line border-y border-line text-sm">
            {plans.map((p) => <li key={p.project.id} className="flex justify-between py-3"><span>{p.project.title}</span><span className="text-xs text-muted">{[p.desktop && 'desktop', p.mobile && 'mobile'].filter(Boolean).join(' + ')}</span></li>)}
          </ul>
          <Btn variant="primary" onClick={run} disabled={busy}>{busy ? 'Uploading…' : `Upload for ${plans.length} project${plans.length > 1 ? 's' : ''}`}</Btn>
        </section>
      )}
      {unmatched.length > 0 && <Notice>No project matches these folders, so they were skipped: {unmatched.join(', ')}.</Notice>}
      {log.map((l, i) => <Notice key={i} tone={l.tone}>{l.text}</Notice>)}
      <p className="text-xs text-muted">Folder names must match project slugs (the capture script uses them). Existing desktop and mobile screenshots for a project are replaced. The taller “full” images are not imported.</p>
    </div>
  )
}
