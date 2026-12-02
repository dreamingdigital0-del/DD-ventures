import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Logo, Emblem } from '@/brand/Logo'
import { NAV } from '@/content/site'

export function SiteNav({ overlay = false }: { overlay?: boolean }) {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open])

  const link = ({ isActive }: { isActive: boolean }) =>
    `relative text-[13px] tracking-wide transition-colors duration-200 ease-[var(--ease-luxe)] ${isActive ? 'text-ivory' : 'text-muted hover:text-ivory'}`

  return (
    <header className={`${overlay ? 'absolute' : 'relative border-b border-line'} inset-x-0 top-0 z-40`}>
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <Link to="/" aria-label="Digital Dynasty Ventures — home" className="block">
          <Logo tone="dark" title={null} className="hidden h-9 w-auto sm:block" />
          <Emblem tone="dark" title={null} className="h-9 w-auto sm:hidden" />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-10 md:flex">
          {NAV.slice(0, 3).map((n) => (
            <NavLink key={n.to} to={n.to} className={link}>
              {({ isActive }) => (
                <>
                  {n.label}
                  {isActive && <span className="absolute -bottom-1.5 left-0 h-px w-full bg-gold" />}
                </>
              )}
            </NavLink>
          ))}
          <Link
            to="/contact"
            className="rounded-full border border-line-strong px-5 py-2 text-[13px] whitespace-nowrap text-ivory transition-colors duration-200 hover:border-gold hover:text-gold"
          >
            Start a project
          </Link>
        </nav>

        <button
          onClick={() => setOpen((o) => !o)}
          className="flex h-10 w-10 items-center justify-center md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          <span className="relative block h-3 w-6" aria-hidden>
            <span className={`absolute left-0 h-px w-6 bg-ivory transition-transform duration-200 ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
            <span className={`absolute left-0 h-px w-6 bg-ivory transition-transform duration-200 ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
          </span>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="absolute inset-x-0 top-full z-50 border-b border-line bg-obsidian px-5 pt-4 pb-10 md:hidden"
          >
            <nav aria-label="Mobile">
              {[{ to: '/', label: 'Home' }, ...NAV].map((n, i) => (
                <motion.div key={n.to} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i, duration: 0.2 }}>
                  <NavLink
                    to={n.to}
                    end={n.to === '/'}
                    className="flex w-full items-baseline justify-between border-b border-line py-4 text-left font-serif text-4xl text-ivory"
                  >
                    {({ isActive }) => (
                      <>
                        {n.label}
                        {isActive && <span className="h-1.5 w-1.5 rounded-full bg-gold" />}
                      </>
                    )}
                  </NavLink>
                </motion.div>
              ))}
            </nav>
            <Link to="/contact" className="mt-8 block w-full rounded-full bg-ivory py-4 text-center text-sm font-medium text-obsidian">
              Start a project
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
