import React, { useMemo } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { Page } from '@/components/Page'
import { Reveal } from '@/components/Reveal'
import { ProjectCard } from '@/components/ProjectCard'
import { useProjects } from '@/lib/projects'

const STATUSES = [
  { id: 'all', label: 'All' },
  { id: 'completed', label: 'Completed' },
  { id: 'ongoing', label: 'In progress' },
]

export default function Work() {
  const { projects, categories, loading, error } = useProjects()
  const [params, setParams] = useSearchParams()
  const cat = params.get('category') ?? 'all'
  const stat = params.get('status') ?? 'all'
  const q = params.get('q') ?? ''

  const set = (k: string, v: string) => {
    const n = new URLSearchParams(params)
    if (!v || v === 'all') n.delete(k)
    else n.set(k, v)
    setParams(n, { replace: true })
  }

  const used = useMemo(() => categories.filter((c) => projects.some((p) => p.category === c.id)), [categories, projects])
  const shown = useMemo(
    () =>
      projects.filter(
        (p) =>
          (cat === 'all' || p.category === cat) &&
          (stat === 'all' || p.status === stat) &&
          (!q || `${p.title} ${p.client ?? ''} ${p.summary} ${p.technologies.join(' ')}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [projects, cat, stat, q],
  )

  const chip = (active: boolean) =>
    `rounded-full border px-4 py-2 text-[13px] whitespace-nowrap transition-colors duration-200 ${active ? 'border-gold bg-gold/10 text-gold' : 'border-line-strong text-muted hover:border-ivory/40 hover:text-ivory'}`

  return (
    <Page title="Work" description="Selected websites, online stores and web applications by Digital Dynasty Ventures, including projects currently in progress." path="/work">
      <section className="mx-auto max-w-[1440px] px-5 pt-16 sm:px-8 lg:px-12 lg:pt-24">
        <h1 className="font-serif text-6xl leading-[0.92] sm:text-8xl lg:text-[132px]">Our work</h1>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-ivory/75">Completed projects and work in progress. Each one has its own case study.</p>

        <div className="mt-14 flex flex-col gap-5 border-t border-line pt-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            <button className={chip(cat === 'all')} aria-pressed={cat === 'all'} onClick={() => set('category', 'all')}>All</button>
            {used.map((c) => (
              <button key={c.id} className={chip(cat === c.id)} aria-pressed={cat === c.id} onClick={() => set('category', c.id)}>{c.label}</button>
            ))}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex gap-2" role="group" aria-label="Filter by status">
              {STATUSES.map((s) => (
                <button key={s.id} className={chip(stat === s.id)} aria-pressed={stat === s.id} onClick={() => set('status', s.id)}>{s.label}</button>
              ))}
            </div>
            <label className="relative block">
              <span className="sr-only">Search projects</span>
              <Search size={15} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
              <input
                value={q}
                onChange={(e) => set('q', e.target.value)}
                placeholder="Search"
                className="w-full rounded-full border border-line-strong bg-transparent py-2 pr-4 pl-10 text-[13px] text-ivory placeholder:text-muted focus:border-gold focus:outline-none sm:w-52"
              />
            </label>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24" aria-live="polite">
        {loading ? (
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
            {[0, 1, 2].map((i) => <div key={i} className="aspect-[4/3] animate-pulse rounded-sm bg-graphite motion-reduce:animate-none" />)}
          </div>
        ) : error ? (
          <p className="max-w-md text-muted">The project list could not be loaded right now. Please refresh the page, or <Link className="text-ivory underline underline-offset-4" to="/contact">get in touch</Link>.</p>
        ) : projects.length === 0 ? (
          <div className="border-t border-line pt-10">
            <p className="max-w-lg font-serif text-3xl leading-snug text-ivory/80">Our portfolio is being assembled. Tell us about your project and we will share relevant work directly.</p>
            <Link to="/contact" className="mt-8 inline-block rounded-full bg-ivory px-7 py-4 text-sm font-medium text-obsidian hover:bg-gold-soft">Start a project</Link>
          </div>
        ) : shown.length === 0 ? (
          <p className="text-muted">No projects match those filters. <button className="text-ivory underline underline-offset-4" onClick={() => setParams({}, { replace: true })}>Clear filters</button></p>
        ) : (
          <div className="grid gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((p, i) => (
              <Reveal key={p.id} delay={Math.min(i, 5) * 0.04}>
                <ProjectCard project={p} />
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </Page>
  )
}
