import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Page } from '@/components/Page'
import { Reveal } from '@/components/Reveal'
import { Emblem } from '@/brand/Logo'
import { ABOUT, VALUES } from '@/content/site'

export default function About() {
  return (
    <Page title="About" description="Digital Dynasty Ventures is a digital studio designing and building websites, online stores, web applications and cinematic digital experiences." path="/about">
      <section className="mx-auto max-w-[1440px] px-5 pt-16 sm:px-8 lg:px-12 lg:pt-24">
        <p className="text-sm text-gold">About the studio</p>
        <h1 className="mt-8 max-w-6xl font-serif text-5xl leading-[1.02] sm:text-7xl lg:text-[104px]">{ABOUT.statement}</h1>
      </section>

      <Reveal className="mx-auto mt-16 max-w-[1440px] px-5 sm:px-8 lg:mt-24 lg:px-12">
        <div className="hero-atmosphere relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-sm border border-line sm:aspect-[21/9]" aria-hidden>
          <Emblem tone="dark" title={null} className="h-2/5 w-auto opacity-90" />
        </div>
      </Reveal>

      <section className="mx-auto grid max-w-[1440px] gap-12 px-5 py-24 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12 lg:py-36">
        <Reveal className="lg:col-span-4"><h2 className="font-serif text-4xl sm:text-5xl">A creative house, not a production line.</h2></Reveal>
        <Reveal delay={0.05} className="space-y-6 text-lg leading-relaxed text-ivory/75 lg:col-span-6 lg:col-start-7">
          {ABOUT.paragraphs.map((p) => <p key={p}>{p}</p>)}
        </Reveal>
      </section>

      <section className="border-t border-line bg-graphite">
        <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
          <Reveal><h2 className="font-serif text-5xl leading-none sm:text-7xl">What we hold ourselves to</h2></Reveal>
          <dl className="mt-16">
            {VALUES.map((v, i) => (
              <Reveal key={v.title} delay={0.04 * i}>
                <div className="grid gap-4 border-t border-line py-10 md:grid-cols-12 md:gap-10">
                  <dt className="font-serif text-3xl sm:text-4xl md:col-span-5">{v.title}</dt>
                  <dd className="max-w-xl text-base leading-relaxed text-muted md:col-span-6 md:col-start-7">{v.body}</dd>
                </div>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-5 py-24 sm:px-8 lg:flex-row lg:items-end lg:px-12">
          <p className="max-w-3xl font-serif text-5xl leading-[1.02] sm:text-7xl">See the work, then let’s talk.</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link to="/work" className="rounded-full border border-line-strong px-7 py-4 text-center text-sm whitespace-nowrap hover:border-gold hover:text-gold">View our work</Link>
            <Link to="/contact" className="group flex items-center justify-center gap-3 rounded-full bg-ivory px-7 py-4 text-sm font-medium whitespace-nowrap text-obsidian hover:bg-gold-soft">
              Start a project <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>
    </Page>
  )
}
