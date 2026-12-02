import React from 'react'
import { Link } from 'react-router-dom'
import { Page } from '@/components/Page'

export default function NotFound() {
  return (
    <Page title="Page not found" noindex>
      <section className="mx-auto flex min-h-[70vh] max-w-[1440px] flex-col justify-center px-5 py-24 sm:px-8 lg:px-12">
        <p className="text-sm text-gold">404</p>
        <h1 className="mt-6 font-serif text-6xl leading-[0.95] sm:text-8xl">This page doesn’t exist.</h1>
        <p className="mt-6 max-w-md text-muted">The link may be out of date, or the project may no longer be public.</p>
        <div className="mt-10 flex gap-3">
          <Link to="/" className="rounded-full bg-ivory px-7 py-4 text-sm font-medium text-obsidian hover:bg-gold-soft">Back to home</Link>
          <Link to="/work" className="rounded-full border border-line-strong px-7 py-4 text-sm hover:border-gold hover:text-gold">View our work</Link>
        </div>
      </section>
    </Page>
  )
}
