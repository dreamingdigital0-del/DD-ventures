import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { useCategoryLabel } from '@/lib/projects'
import type { Project } from '@/lib/types'
import { Plate } from './Plate'

export function StatusMark({ status }: { status: Project['status'] }) {
  const ongoing = status === 'ongoing'
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-medium tracking-wide backdrop-blur-sm ${
        ongoing ? 'border border-gold/60 bg-obsidian/70 text-gold' : 'bg-ivory/90 text-obsidian'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${ongoing ? 'animate-pulse bg-gold motion-reduce:animate-none' : 'bg-obsidian'}`} />
      {ongoing ? 'In progress' : status === 'completed' ? 'Completed' : status}
    </span>
  )
}

export function ProjectCard({ project, size = 'regular' }: { project: Project; size?: 'large' | 'regular' }) {
  const label = useCategoryLabel()
  return (
    <Link to={`/work/${project.slug}`} className="group flex h-full w-full flex-col text-left">
      <div className={`relative w-full overflow-hidden rounded-sm bg-graphite ${size === 'large' ? 'aspect-[4/3] lg:aspect-[16/11]' : 'aspect-[4/3]'}`}>
        {project.cover ? (
          <img
            src={project.cover}
            alt={`${project.title} — preview`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top transition-transform duration-500 ease-[var(--ease-luxe)] group-hover:scale-[1.04]"
          />
        ) : (
          <Plate className="h-full w-full" />
        )}
        <div className="absolute top-4 left-4 flex gap-2">
          <StatusMark status={project.status} />
          {project.demo && <span className="rounded-full bg-obsidian/70 px-3 py-1 text-[11px] text-muted backdrop-blur-sm">Sample</span>}
        </div>
        <span className="absolute right-4 bottom-4 flex h-11 w-11 translate-y-2 items-center justify-center rounded-full bg-ivory text-obsidian opacity-0 transition-[opacity,transform] duration-200 ease-[var(--ease-luxe)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
          <ArrowUpRight size={18} />
        </span>
      </div>
      <div className="mt-5 flex items-baseline justify-between gap-4">
        <h3 className={`font-serif text-ivory ${size === 'large' ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-[28px]'}`}>{project.title}</h3>
        {project.year && <span className="shrink-0 text-xs text-muted">{project.year}</span>}
      </div>
      <p className="mt-1 text-xs tracking-wide text-gold">{label(project.category)}</p>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{project.summary}</p>
      <span className="mt-auto pt-5 text-[13px] text-ivory underline decoration-line-strong underline-offset-[6px] transition-colors duration-200 group-hover:decoration-gold">
        View project
      </span>
    </Link>
  )
}
