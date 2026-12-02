import React from 'react'
import { Link } from 'react-router-dom'
import { PageHeader, Btn, Notice, StatusPill, fmtDate } from '../ui'
import { useAsync } from '../hooks'
import { listInquiries, listProjects } from '../api'

export default function Overview() {
  const { data, error, loading } = useAsync(async () => ({ projects: await listProjects(), inquiries: await listInquiries() }))
  const p = data?.projects ?? []
  const stat = (label: string, n: number) => (
    <div className="rounded-md border border-line p-5"><p className="text-xs text-muted">{label}</p><p className="mt-3 font-serif text-5xl">{n}</p></div>
  )
  return (
    <div className="space-y-10">
      <PageHeader title="Overview" description="What is live, what is in progress and who has written in." actions={<Link to="/studio/projects/new"><Btn variant="primary">Add project</Btn></Link>} />
      {error && <Notice tone="error">{error}</Notice>}
      {loading ? <p className="text-sm text-muted" role="status">Loading…</p> : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            {stat('Live on site', p.filter((x) => x.published && ['completed', 'ongoing'].includes(x.status)).length)}
            {stat('In progress', p.filter((x) => x.status === 'ongoing').length)}
            {stat('Drafts', p.filter((x) => x.status === 'draft').length)}
            {stat('Featured', p.filter((x) => x.featured).length)}
            {stat('New inquiries', (data?.inquiries ?? []).filter((i) => i.status === 'new').length)}
          </div>
          <section>
            <h2 className="mb-4 font-serif text-3xl">Recently updated</h2>
            {p.length === 0 ? <p className="text-sm text-muted">No projects yet. Add your first one to see it here.</p> : (
              <ul className="divide-y divide-line border-y border-line">
                {[...p].sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '')).slice(0, 6).map((x) => (
                  <li key={x.id}><Link to={`/studio/projects/${x.id}`} className="flex items-center justify-between gap-4 py-4 hover:text-gold"><span className="truncate">{x.title}</span><span className="flex shrink-0 items-center gap-4 text-xs text-muted"><StatusPill status={x.status} />{fmtDate(x.updatedAt)}</span></Link></li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  )
}
