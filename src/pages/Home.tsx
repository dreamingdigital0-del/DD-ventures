import React, { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Page } from '@/components/Page'
import { Reveal } from '@/components/Reveal'
import { ProjectCard } from '@/components/ProjectCard'
import { Plate } from '@/components/Plate'
import { Emblem } from '@/brand/Logo'
import { HERO, PRINCIPLES, SERVICES } from '@/content/site'
import { useProjects, useCategoryLabel } from '@/lib/projects'
import { useIntro } from '@/lib/intro'
import { usePosts, fmtLong } from '@/lib/journal'
import { SITE } from '@/lib/seo'

const ease = [0.23, 1, 0.32, 1] as const

export default function Home() {
  const reduce = useReducedMotion()
  const { active } = useIntro()
  const { projects, loading } = useProjects()
  const label = useCategoryLabel()
  const [activeService, setActiveService] = useState(0)

  const marked = projects.filter((p) => p.featured)
  const featured = marked.length ? marked : projects.slice(0, 3) // nothing featured yet: show the first three
  const latest = projects.filter((p) => !featured.includes(p)).slice(0, 6)
  const { posts } = usePosts()
  const [lead, ...rest] = featured
  const [first, ...second] = HERO.headline.split('. ')
  const go = active ? 'hidden' : 'show'
  const v = (y: number, delay: number) => ({
    hidden: { opacity: 0, y: reduce ? 0 : y },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, delay, ease } },
  })

  const svc = SERVICES[activeService]

  return (
    <Page
      overlay
      path="/"
      jsonLd={{ '@context': 'https://schema.org', '@type': 'Organization', name: SITE.name, url: SITE.url, logo: `${SITE.url}/brand/emblem-dark.svg` }}
    >
      {/* Hero */}
      <section className="hero-atmosphere hero-grain relative flex min-h-[720px] flex-col overflow-hidden lg:min-h-[880px]">
        <div className="hero-light pointer-events-none absolute -top-1/4 right-[-10%] h-[90%] w-[70%] rounded-full bg-[radial-gradient(closest-side,rgb(185_161_107/0.14),transparent)]" aria-hidden />
        <Emblem tone="dark" title={null} className="pointer-events-none absolute top-1/2 right-[-8%] w-[72vw] max-w-[920px] -translate-y-[58%] opacity-[0.07]" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(to_top,var(--color-obsidian),transparent)]" />

        <div className="relative mx-auto mt-auto w-full max-w-[1440px] px-5 pt-40 pb-12 sm:px-8 sm:pb-16 lg:px-12 lg:pb-20">
          <motion.div initial="hidden" animate={go}>
            <h1 className="max-w-5xl font-serif text-[52px] leading-[0.95] tracking-[-0.01em] sm:text-[88px] lg:text-[128px]">
              <motion.span className="block" variants={v(24, 0.05)}>
                {first}
                {second.length ? '.' : ''}
              </motion.span>
              {second.length > 0 && (
                <motion.span className="block text-gold-soft italic" variants={v(24, 0.18)}>
                  {second.join('. ')}
                </motion.span>
              )}
            </h1>

            <motion.div variants={v(12, 0.35)} className="mt-10 flex flex-col gap-8 border-t border-line pt-8 lg:flex-row lg:items-end lg:justify-between">
              <p className="max-w-md text-base leading-relaxed text-ivory/75 sm:text-lg">{HERO.statement}</p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/work"
                  className="group flex items-center justify-center gap-3 rounded-full bg-ivory px-7 py-4 text-sm font-medium whitespace-nowrap text-obsidian transition-colors duration-200 hover:bg-gold-soft"
                >
                  Explore our work
                  <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/contact"
                  className="flex items-center justify-center rounded-full border border-line-strong px-7 py-4 text-sm whitespace-nowrap text-ivory transition-colors duration-200 hover:border-gold hover:text-gold"
                >
                  Start a project
                </Link>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Selected projects */}
      <section className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-36" aria-labelledby="selected">
        <Reveal className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <h2 id="selected" className="font-serif text-5xl leading-none sm:text-7xl">Selected projects</h2>
          <Link to="/work" className="flex items-center gap-2 self-start text-sm text-muted transition-colors duration-200 hover:text-ivory sm:self-auto">
            All work <ArrowUpRight size={16} />
          </Link>
        </Reveal>

        {loading ? (
          <div className="mt-14 grid gap-10 lg:grid-cols-12" aria-hidden>
            <div className="aspect-[16/11] animate-pulse rounded-sm bg-graphite lg:col-span-7 motion-reduce:animate-none" />
            <div className="aspect-[4/3] animate-pulse rounded-sm bg-graphite lg:col-span-5 motion-reduce:animate-none" />
          </div>
        ) : lead ? (
          <div className="mt-14 grid gap-14 lg:grid-cols-12 lg:gap-10">
            <Reveal className="lg:col-span-7 lg:self-start">
              <ProjectCard project={lead} size="large" />
            </Reveal>
            <div className="grid gap-14 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:gap-12 lg:pt-32">
              {rest.slice(0, 2).map((p, i) => (
                <Reveal key={p.id} delay={0.05 * (i + 1)}>
                  <ProjectCard project={p} />
                </Reveal>
              ))}
            </div>
          </div>
        ) : (
          <Reveal className="mt-14 border-t border-line pt-10">
            <p className="max-w-lg font-serif text-3xl leading-snug text-ivory/80">Our portfolio is being assembled. Tell us about your project and we will share relevant work directly.</p>
            <Link to="/contact" className="mt-8 inline-flex items-center gap-2 rounded-full border border-line-strong px-6 py-3 text-sm hover:border-gold hover:text-gold">
              Start a project <ArrowRight size={16} />
            </Link>
          </Reveal>
        )}
      </section>

      {/* Services index */}
      <section className="border-y border-line bg-graphite" aria-labelledby="services-h">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-24 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12 lg:py-32">
          <Reveal className="lg:col-span-4">
            <h2 id="services-h" className="font-serif text-5xl leading-none sm:text-6xl">Services &amp; capabilities</h2>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">Strategy, design and engineering under one roof, so nothing is lost between the idea and the build.</p>
            <div className="relative mt-10 hidden min-h-[220px] overflow-hidden rounded-sm border border-line bg-obsidian p-7 lg:block" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={svc.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease }}>
                  <p className="text-xs text-gold">Includes</p>
                  <ul className="mt-4 space-y-3">
                    {svc.deliverables.map((d) => (
                      <li key={d} className="border-b border-line pb-3 text-sm text-ivory/90">{d}</li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>
          </Reveal>

          <ul className="lg:col-span-7 lg:col-start-6">
            {SERVICES.map((s, i) => (
              <li key={s.id}>
                <Link
                  to={`/services#${s.id}`}
                  onMouseEnter={() => setActiveService(i)}
                  onFocus={() => setActiveService(i)}
                  className="group flex w-full items-baseline justify-between gap-6 border-b border-line py-6 text-left"
                >
                  <span className="min-w-0">
                    <span className={`block font-serif text-3xl leading-tight transition-colors duration-200 sm:text-[40px] ${activeService === i ? 'text-ivory' : 'text-ivory/45'}`}>{s.name}</span>
                    <span className={`mt-2 block text-sm text-muted transition-opacity duration-200 ${activeService === i ? 'lg:opacity-100' : 'lg:opacity-0'}`}>{s.line}</span>
                  </span>
                  <ArrowUpRight size={20} className={`shrink-0 transition-[color,transform] duration-200 ${activeService === i ? 'translate-x-0 text-gold' : '-translate-x-1 text-ivory/30'}`} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Philosophy */}
      <section className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-40">
        <Reveal>
          <p className="text-sm text-gold">Our philosophy</p>
          <p className="mt-8 max-w-5xl font-serif text-4xl leading-[1.12] sm:text-6xl lg:text-[76px]">
            We would rather make one thing exceptional than ten things <em className="text-muted">adequate</em>. Every pixel, every query, every word has to earn its place.
          </p>
        </Reveal>
        <div className="mt-20 grid gap-12 border-t border-line pt-10 md:grid-cols-3 md:gap-10">
          {PRINCIPLES.map((p, i) => (
            <Reveal key={p.title} delay={0.05 * i}>
              <h3 className="font-serif text-2xl text-ivory">{p.title}</h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">{p.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Latest creations */}
      {latest.length > 0 && (
        <section className="border-t border-line py-24 lg:py-32" aria-labelledby="latest">
          <Reveal className="mx-auto flex max-w-[1440px] items-end justify-between px-5 sm:px-8 lg:px-12">
            <h2 id="latest" className="font-serif text-5xl leading-none sm:text-6xl">Latest creations</h2>
          </Reveal>
          <div className="mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-4 sm:px-8 lg:px-12 [&::-webkit-scrollbar]:hidden" tabIndex={0} aria-label="Latest projects, scrollable">
            {latest.map((p) => (
              <Link key={p.id} to={`/work/${p.slug}`} className="group w-[78%] shrink-0 snap-start text-left sm:w-[44%] lg:w-[30%]">
                <div className="aspect-[4/5] overflow-hidden rounded-sm bg-graphite">
                  {p.cover ? (
                    <img src={p.cover} alt={`${p.title} — preview`} loading="lazy" decoding="async" className="h-full w-full object-cover object-top transition-transform duration-500 ease-[var(--ease-luxe)] group-hover:scale-[1.04]" />
                  ) : (
                    <Plate className="h-full w-full" />
                  )}
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-3">
                  <span className="font-serif text-2xl">{p.title}</span>
                  <span className="shrink-0 text-xs text-gold">{label(p.category)}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* From the journal */}
      {posts.length > 0 && (
        <section className="border-t border-line py-24 lg:py-32" aria-labelledby="journal-h">
          <Reveal className="mx-auto flex max-w-[1440px] items-end justify-between px-5 sm:px-8 lg:px-12">
            <h2 id="journal-h" className="font-serif text-5xl leading-none sm:text-6xl">From the Journal</h2>
            <Link to="/journal" className="flex items-center gap-2 text-sm text-muted transition-colors duration-200 hover:text-ivory">All articles <ArrowUpRight size={16} /></Link>
          </Reveal>
          <div className="mx-auto mt-12 grid max-w-[1440px] gap-10 px-5 sm:px-8 md:grid-cols-3 lg:px-12">
            {posts.slice(0, 3).map((p) => (
              <Link key={p.id} to={`/journal/${p.slug}`} className="group block border-t border-line pt-6">
                <p className="text-xs text-gold">{p.tags[0] ?? 'Journal'} · {fmtLong(p.publishedAt)}</p>
                <h3 className="mt-3 font-serif text-3xl leading-tight transition-colors duration-200 group-hover:text-gold-soft">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{p.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-36">
          <Reveal>
            <Link to="/contact" className="group block w-full text-left">
              <p className="text-sm text-muted">Have something in mind?</p>
              <span className="mt-6 flex items-end justify-between gap-6">
                <span className="font-serif text-6xl leading-[0.95] sm:text-8xl lg:text-[160px]">
                  Let’s build it<span className="text-gold">.</span>
                </span>
                <span className="mb-3 flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-line-strong transition-colors duration-200 group-hover:border-gold group-hover:bg-gold group-hover:text-obsidian sm:h-24 sm:w-24">
                  <ArrowUpRight size={28} />
                </span>
              </span>
            </Link>
          </Reveal>
        </div>
      </section>
    </Page>
  )
}
