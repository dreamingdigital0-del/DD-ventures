import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Pencil, Trash2 } from 'lucide-react'
import { Btn, Notice, PageHeader, StatusPill, Toggle, fieldCls, fmtDate } from '../ui'
import { useAsync } from '../hooks'
import { deleteProject, listCategories, listProjects, patchProject } from '../api'

const TABS = ['all', 'completed', 'ongoing', 'draft', 'archived'] as const

export default function Projects() {
  const { data, error, loading, reload } = useAsync(async () => ({ projects: await listProjects(), cats: await listCategories() }))
  const [tab, setTab] = useState<(typeof TABS)[number]>('all')
  const [q, setQ] = useState('')
  const [msg, setMsg] = useState<{ tone: 'error' | 'success'; text: string } | null>(null)
  const [del, setDel] = useState<string | null>(null)

  const rows = useMemo(() => (data?.projects ?? []).filter((p) => (tab === 'all' || p.status === tab) && (!q || `${p.title} ${p.client ?? ''}`.toLowerCase().includes(q.toLowerCase()))), [data, tab, q])
  const cat = (id: string) => data?.cats.find((c) => c.id === id)?.label ?? id

  const act = async (fn: () => Promise<void>, ok: string) => {
    try {
      await fn()
      setMsg({ tone: 'success', text: ok })
      reload()
    } catch (e) {
      setMsg({ tone: 'error', text: e instanceof Error ? e.message : 'Failed.' })
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader title="Projects" description="Publish, feature and edit everything shown in the portfolio." actions={<Link to="/studio/projects/new"><Btn variant="primary">Add project</Btn></Link>} />
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
          {TABS.map((t) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)} className={`rounded-full px-3.5 py-1.5 text-xs capitalize ${tab === t ? 'bg-ivory text-obsidian' : 'border border-line-strong text-muted hover:text-ivory'}`}>{t}</button>)}
        </div>
        <input aria-label="Search projects" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} className={`${fieldCls} sm:w-60`} />
      </div>

      {loading ? <p className="text-sm text-muted" role="status">Loading…</p> : rows.length === 0 ? (
        <p className="text-sm text-muted">{data?.projects.length ? 'No projects match.' : 'No projects yet. Use “Add project” to create the first one.'}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="text-xs text-muted"><tr className="border-b border-line"><th className="py-3 font-normal">Project</th><th className="font-normal">Category</th><th className="font-normal">Status</th><th className="font-normal">Published</th><th className="font-normal">Featured</th><th className="font-normal">Updated</th><th /></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="border-b border-line align-middle">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      {p.cover ? <img src={p.cover} alt="" className="h-10 w-14 rounded-sm object-cover object-top" /> : <span className="h-10 w-14 rounded-sm bg-graphite" />}
                      <div className="min-w-0"><Link to={`/studio/projects/${p.id}`} className="block truncate hover:text-gold">{p.title}</Link><span className="text-xs text-muted">{p.client}</span></div>
                    </div>
                  </td>
                  <td className="pr-4 text-muted">{cat(p.category)}</td>
                  <td className="pr-4"><StatusPill status={p.status} /></td>
                  <td className="pr-4"><Toggle label={`Publish ${p.title}`} on={p.published} disabled={p.status === 'draft' || p.status === 'archived'} onChange={(v) => act(() => patchProject(p.id, { published: v }), v ? 'Published.' : 'Unpublished.')} /></td>
                  <td className="pr-4"><Toggle label={`Feature ${p.title}`} on={p.featured} onChange={(v) => act(() => patchProject(p.id, { featured: v }), v ? 'Featured.' : 'Removed from featured.')} /></td>
                  <td className="pr-4 text-xs text-muted">{fmtDate(p.updatedAt)}</td>
                  <td className="text-right">
                    <span className="inline-flex gap-1">
                      <Link to={`/studio/preview/${p.id}`} target="_blank" aria-label={`Preview ${p.title}`} className="rounded p-2 text-muted hover:bg-ivory/5 hover:text-ivory"><Eye size={15} /></Link>
                      <Link to={`/studio/projects/${p.id}`} aria-label={`Edit ${p.title}`} className="rounded p-2 text-muted hover:bg-ivory/5 hover:text-ivory"><Pencil size={15} /></Link>
                      <button aria-label={`Delete ${p.title}`} onClick={() => setDel(p.id)} className="rounded p-2 text-muted hover:bg-ivory/5 hover:text-danger"><Trash2 size={15} /></button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {del && (
        <div role="alertdialog" aria-modal="true" aria-label="Delete project" className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 p-6">
          <div className="w-full max-w-md rounded-md border border-line-strong bg-graphite p-6">
            <h2 className="font-serif text-3xl">Delete this project?</h2>
            <p className="mt-3 text-sm text-muted">This removes the project permanently. Uploaded files stay in storage. To hide it instead, archive it.</p>
            <div className="mt-6 flex justify-end gap-2"><Btn onClick={() => setDel(null)}>Cancel</Btn><Btn variant="danger" onClick={() => { const id = del; setDel(null); act(() => deleteProject(id), 'Project deleted.') }}>Delete</Btn></div>
          </div>
        </div>
      )}
    </div>
  )
}
