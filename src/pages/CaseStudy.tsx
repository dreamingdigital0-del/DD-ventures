import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { Page } from '@/components/Page'
import { Reveal } from '@/components/Reveal'
import { ProjectCard, StatusMark } from '@/components/ProjectCard'
import { BrowserFrame, PhoneFrame } from '@/components/DeviceFrame'
import { Plate } from '@/components/Plate'
import { useCategoryLabel, useProjects } from '@/lib/projects'
import { SITE } from '@/lib/seo'
import type { Project } from '@/lib/types'
import NotFound from './NotFound'

const isVideoFile = (u: string) => /\.(mp4|webm)(\?|$)/i.test(u)

export default function CaseStudy({ preview }: { preview?: Project } = {}) {
  const { slug } = useParams()
  const { projects, loading } = useProjects()
  const label = useCategoryLabel()
  const project = preview ?? projects.find((p) => p.slug === slug)

  if (loading && !preview) {
    return (
      <Page title="Project" path={`/work/${slug}`}>
        <div className="mx-auto max-w-[1440px] px-5 py-32 sm:px-8 lg:px-12" aria-busy="true">
          <div className="h-16 w-2/3 animate-pulse rounded bg-graphite motion-reduce:animate-none" />
          <div className="mt-12 aspect-[16/9] animate-pulse rounded bg-graphite motion-reduce:animate-none" />
        </div>
      </Page>
    )
  }
  if (!project) return <NotFound />

  const i = projects.indexOf(project)
  const next = projects[(i + 1) % projects.length]
  const desktops = project.gallery.filter((m) => m.kind === 'desktop')
  const mobiles = project.gallery.filter((m) => m.kind === 'mobile')
  const details = project.gallery.filter((m) => m.kind === 'detail')
  const hero = desktops[0]?.src ?? project.cover
  const more = [...projects.filter((p) => p.id !== project.id && p.category === project.category), ...projects.filter((p) => p.id !== project.id && p.category !== project.category)].slice(0, 2)

  const meta: [string, React.ReactNode][] = [
    ['Client', project.client],
    ['Year', project.year],
    ['Category', label(project.category)],
    ['Status', project.status === 'ongoing' ? 'In progress' : 'Completed'],
  ].filter(([, v]) => v) as [string, React.ReactNode][]

  return (
    <Page
      title={project.seoTitle || project.title}
      description={project.seoDescription || project.summary}
      image={project.ogImage || (project.cover?.startsWith('http') ? project.cover : undefined)}
      path={`/work/${project.slug}`}
      noindex={project.demo || !!preview}
      jsonLd={{ '@context': 'https://schema.org', '@type': 'CreativeWork', name: project.title, description: project.summary, creator: { '@type': 'Organization', name: SITE.name }, ...(project.liveUrl ? { url: project.liveUrl } : {}) }}
    >
      <section className="mx-auto max-w-[1440px] px-5 pt-10 sm:px-8 lg:px-12 lg:pt-14">
        <Link to="/work" className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ivory"><ArrowLeft size={16} /> All work</Link>
        <div className="mt-10 flex flex-wrap items-center gap-3"><StatusMark status={project.status} />{project.demo && <span className="text-xs text-muted">Sample entry</span>}</div>
        <h1 className="mt-6 max-w-6xl font-serif text-6xl leading-[0.95] sm:text-8xl lg:text-[120px]">{project.title}</h1>
        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-ivory/75 sm:text-xl">{project.summary}</p>

        <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-line pt-8 sm:grid-cols-4">
          {meta.map(([k, v]) => (
            <div key={k}><dt className="text-xs text-muted">{k}</dt><dd className="mt-2 text-sm text-ivory">{v}</dd></div>
          ))}
        </dl>
        {project.liveUrl && (
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="group mt-10 inline-flex items-center gap-3 rounded-full bg-ivory px-7 py-4 text-sm font-medium text-obsidian transition-colors hover:bg-gold-soft">
            Visit live website <ArrowUpRight size={16} className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        )}
      </section>

      <Reveal className="mx-auto mt-16 max-w-[1440px] px-5 sm:px-8 lg:mt-24 lg:px-12">
        {hero ? <BrowserFrame src={hero} alt={`${project.title} — desktop view`} url={project.liveUrl} /> : <Plate className="aspect-[16/9] rounded-md" />}
      </Reveal>

      {(project.overview || project.challenge || project.objectives.length > 0) && (
        <section className="mx-auto grid max-w-[1440px] gap-14 px-5 py-24 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12 lg:py-36">
          <div className="space-y-12 lg:col-span-7">
            {project.overview && <Reveal><h2 className="font-serif text-4xl sm:text-5xl">Overview</h2><p className="mt-6 max-w-2xl text-lg leading-relaxed whitespace-pre-line text-ivory/75">{project.overview}</p></Reveal>}
            {project.challenge && <Reveal><h2 className="font-serif text-4xl sm:text-5xl">The brief</h2><p className="mt-6 max-w-2xl text-lg leading-relaxed whitespace-pre-line text-ivory/75">{project.challenge}</p></Reveal>}
          </div>
          <div className="space-y-12 lg:col-span-4 lg:col-start-9">
            {project.objectives.length > 0 && <Reveal><h2 className="text-xs text-gold">Objectives</h2><ul className="mt-4 border-t border-line">{project.objectives.map((o) => <li key={o} className="border-b border-line py-4 text-sm leading-relaxed text-ivory/90">{o}</li>)}</ul></Reveal>}
            {project.services.length > 0 && <Reveal><h2 className="text-xs text-gold">Services</h2><ul className="mt-4 border-t border-line">{project.services.map((o) => <li key={o} className="border-b border-line py-3 text-sm text-ivory/90">{o}</li>)}</ul></Reveal>}
            {project.technologies.length > 0 && <Reveal><h2 className="text-xs text-gold">Technologies</h2><ul className="mt-4 flex flex-wrap gap-2">{project.technologies.map((o) => <li key={o} className="rounded-full border border-line-strong px-3 py-1.5 text-xs text-ivory/90">{o}</li>)}</ul></Reveal>}
          </div>
        </section>
      )}

      {(desktops.length > 1 || mobiles.length > 0 || details.length > 0) && (
        <section className="border-t border-line bg-graphite">
          <div className="mx-auto max-w-[1440px] space-y-20 px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
            {desktops.slice(1).map((m) => (
              <Reveal key={m.src}><BrowserFrame src={m.src} alt={m.caption || `${project.title} — desktop view`} />{m.caption && <p className="mt-4 text-xs text-muted">{m.caption}</p>}</Reveal>
            ))}
            {mobiles.length > 0 && (
              <Reveal><h2 className="font-serif text-4xl sm:text-5xl">On mobile</h2>
                <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">{mobiles.map((m) => <div key={m.src}><PhoneFrame src={m.src} alt={m.caption || `${project.title} — mobile view`} />{m.caption && <p className="mt-4 text-center text-xs text-muted">{m.caption}</p>}</div>)}</div>
              </Reveal>
            )}
            {details.length > 0 && (
              <div className="grid gap-8 sm:grid-cols-2">{details.map((m) => <Reveal key={m.src}><img src={m.src} alt={m.caption || `${project.title} — detail`} loading="lazy" decoding="async" className="w-full rounded-sm" />{m.caption && <p className="mt-3 text-xs text-muted">{m.caption}</p>}</Reveal>)}</div>
            )}
          </div>
        </section>
      )}

      {project.video && (
        <section className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12">
          <Reveal>
            <h2 className="font-serif text-4xl sm:text-5xl">Walkthrough</h2>
            {isVideoFile(project.video) ? (
              <video className="mt-10 w-full rounded-md border border-line-strong" controls preload="none" playsInline poster={project.cover}><source src={project.video} />Your browser cannot play this video.</video>
            ) : (
              <a href={project.video} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-2 text-ivory underline underline-offset-4">Watch the walkthrough <ArrowUpRight size={16} /></a>
            )}
          </Reveal>
        </section>
      )}

      {more.length > 0 && (
        <section className="border-t border-line">
          <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
            <h2 className="font-serif text-4xl sm:text-5xl">More work</h2>
            <div className="mt-12 grid gap-12 sm:grid-cols-2">{more.map((p) => <ProjectCard key={p.id} project={p} />)}</div>
            {next && next.id !== project.id && (
              <Link to={`/work/${next.slug}`} className="group mt-20 flex items-center justify-between border-t border-line pt-8">
                <span><span className="block text-xs text-muted">Next project</span><span className="mt-2 block font-serif text-4xl sm:text-6xl">{next.title}</span></span>
                <ArrowRight size={32} className="shrink-0 text-gold transition-transform duration-200 group-hover:translate-x-2" />
              </Link>
            )}
          </div>
        </section>
      )}
    </Page>
  )
}
