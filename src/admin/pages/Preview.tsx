import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProject } from '../api'
import { useAsync } from '../hooks'
import CaseStudy from '@/pages/CaseStudy'
import { Notice } from '../ui'

/** Renders the real public case-study page for a project, including drafts. Visible only to signed-in admins. */
export default function Preview() {
  const { id } = useParams()
  const { data, loading, error } = useAsync(() => getProject(id!), [id])
  if (loading) return <p className="p-10 text-sm text-muted" role="status">Loading…</p>
  if (error || !data) return <div className="p-10"><Notice tone="error">{error || 'Project not found.'}</Notice></div>
  return (
    <>
      <div className="sticky top-0 z-[60] flex items-center justify-between gap-4 bg-gold px-5 py-2 text-xs font-medium text-obsidian">
        <span>Preview — {data.published && ['completed', 'ongoing'].includes(data.status) ? 'this project is live' : 'not public yet'}</span>
        <Link to={`/studio/projects/${data.id}`} className="underline">Back to editor</Link>
      </div>
      <CaseStudy preview={data} />
    </>
  )
}
