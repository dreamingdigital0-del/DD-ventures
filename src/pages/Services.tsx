import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Page } from '@/components/Page'
import { Reveal } from '@/components/Reveal'
import { PROCESS, SERVICES } from '@/content/site'

export default function Services() {
  return (
    <Page title="Services" description="Websites, cinematic and interactive experiences, online stores, web applications and custom WordPress themes and plugins." path="/services">
      <section className="mx-auto max-w-[1440px] px-5 pt-16 pb-16 sm:px-8 lg:px-12 lg:pt-24 lg:pb-24">
        <h1 className="max-w-6xl font-serif text-6xl leading-[0.92] sm:text-8xl lg:text-[132px]">
          What we <em className="text-gold-soft">make</em>, and how we make it.
        </h1>
        <div className="mt-14 grid gap-10 border-t border-line pt-8 lg:grid-cols-12">
          <p className="max-w-xl text-lg leading-relaxed text-ivory/75 lg:col-span-6">Most projects draw on several of these at once. We recommend WordPress or custom code based on what the project needs, and explain why.</p>
          <nav aria-label="Services" className="flex flex-wrap gap-x-6 gap-y-3 lg:col-span-5 lg:col-start-8">
            {SERVICES.map((s) => <a key={s.id} href={`#${s.id}`} className="text-sm text-muted transition-colors duration-200 hover:text-ivory">{s.name}</a>)}
          </nav>
        </div>
      </section>

      {SERVICES.map((s) => (
        <section id={s.id} key={s.id} className="border-t border-line">
          <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12 lg:py-28">
            <Reveal className="lg:col-span-6">
              <h2 className="font-serif text-4xl leading-[1.02] sm:text-6xl">{s.name}</h2>
              <p className="mt-5 font-serif text-2xl text-gold-soft italic">{s.line}</p>
              <p className="mt-6 max-w-lg text-base leading-relaxed text-muted">{s.body}</p>
            </Reveal>
            <Reveal delay={0.05} className="lg:col-span-5 lg:col-start-8">
              <p className="text-xs text-gold">What’s included</p>
              <ul className="mt-4 border-t border-line">
                {s.deliverables.map((d) => <li key={d} className="border-b border-line py-4 text-sm text-ivory/90">{d}</li>)}
              </ul>
            </Reveal>
          </div>
        </section>
      ))}

      <section className="border-t border-line bg-graphite">
        <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
          <Reveal><h2 className="font-serif text-5xl leading-none sm:text-7xl">How an engagement runs</h2></Reveal>
          <ol className="mt-16 grid gap-0 md:grid-cols-5">
            {PROCESS.map((p, i) => (
              <li key={p.title} className="flex h-full flex-col border-t border-line-strong pt-6 pb-10 md:border-t-0 md:border-l md:pt-0 md:pr-6 md:pb-0 md:pl-6">
                <span className="font-serif text-5xl text-gold" aria-hidden>{i + 1}</span>
                <h3 className="mt-6 text-base font-medium">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-5 py-24 sm:px-8 lg:flex-row lg:items-end lg:px-12">
          <p className="max-w-3xl font-serif text-5xl leading-[1.02] sm:text-7xl">Not sure which of these you need?</p>
          <Link to="/contact" className="group flex items-center gap-3 rounded-full bg-ivory px-7 py-4 text-sm font-medium whitespace-nowrap text-obsidian hover:bg-gold-soft">
            Talk it through with us <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
    </Page>
  )
}
