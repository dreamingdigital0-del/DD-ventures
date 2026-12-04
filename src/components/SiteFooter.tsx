import React from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '@/brand/Logo'

const col = 'flex flex-col gap-3'
const a = 'text-sm text-muted transition-colors duration-200 hover:text-ivory'

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-obsidian">
      <div className="mx-auto max-w-[1440px] px-5 pt-16 pb-10 sm:px-8 lg:px-12">
        <div className="grid gap-12 md:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <Logo tone="dark" title="Digital Dynasty Ventures" className="h-11 w-auto" />
            <p className="mt-6 max-w-xs font-serif text-2xl leading-snug text-ivory/80 italic">Building the Digital Tomorrow.</p>
          </div>
          <nav aria-label="Studio" className={col}>
            <p className="mb-1 text-xs text-ivory">Studio</p>
            <Link className={a} to="/work">Work</Link>
            <Link className={a} to="/services">Services</Link>
            <Link className={a} to="/journal">Journal</Link>
            <Link className={a} to="/about">About</Link>
            <Link className={a} to="/contact">Start a project</Link>
          </nav>
          <nav aria-label="Legal" className={col}>
            <p className="mb-1 text-xs text-ivory">Legal</p>
            <Link className={a} to="/privacy">Privacy Policy</Link>
            <Link className={a} to="/terms">Terms &amp; Conditions</Link>
          </nav>
        </div>
        <div className="mt-16 flex flex-col justify-between gap-3 border-t border-line pt-6 text-xs text-muted sm:flex-row">
          <span>© {new Date().getFullYear()} Digital Dynasty Ventures. All rights reserved.</span>
        </div>
      </div>
    </footer>
  )
}
