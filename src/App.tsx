import React, { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ProjectsProvider } from '@/lib/projects'
import { IntroContext } from '@/lib/intro'
import { Intro, shouldPlayIntro } from '@/components/Intro'
import { ErrorBoundary } from '@/components/ErrorBoundary'

const Home = lazy(() => import('@/pages/Home'))
const Work = lazy(() => import('@/pages/Work'))
const CaseStudy = lazy(() => import('@/pages/CaseStudy'))
const Journal = lazy(() => import('@/pages/Journal'))
const JournalPost = lazy(() => import('@/pages/JournalPost'))
const Services = lazy(() => import('@/pages/Services'))
const About = lazy(() => import('@/pages/About'))
const Contact = lazy(() => import('@/pages/Contact'))
const Legal = lazy(() => import('@/pages/Legal'))
const NotFound = lazy(() => import('@/pages/NotFound'))
const Admin = lazy(() => import('@/admin/AdminApp'))

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const t = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 60)
      return () => window.clearTimeout(t)
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname, hash])
  return null
}

function RouteFallback() {
  return (
    <div className="fixed inset-x-0 top-0 z-50 h-px overflow-hidden bg-transparent" role="status" aria-label="Loading">
      <div className="h-full w-1/3 animate-[ddvbar_1.1s_ease-in-out_infinite] bg-gold motion-reduce:animate-none" />
      <style>{`@keyframes ddvbar{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}`}</style>
    </div>
  )
}

function PublicLayout() {
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  return (
    <ProjectsProvider>
      <a href="#main" className="skip-link">Skip to content</a>
      <motion.div key={pathname.split('/').slice(0, 3).join('/')} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}>
        <Suspense fallback={<RouteFallback />}>
          <Outlet />
        </Suspense>
      </motion.div>
    </ProjectsProvider>
  )
}

export default function App() {
  const [introActive, setIntroActive] = useState(() => shouldPlayIntro())
  const shell = useRef<HTMLDivElement>(null)

  // While the entry film is up, the page behind it is inert (no focus, no screen-reader access).
  useEffect(() => {
    const el = shell.current
    if (!el) return
    if (introActive) el.setAttribute('inert', '')
    else el.removeAttribute('inert')
  }, [introActive])

  return (
    <IntroContext.Provider value={{ active: introActive }}>
      <div ref={shell}>
        <ScrollManager />
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="work" element={<Work />} />
            <Route path="work/:slug" element={<CaseStudy />} />
            <Route path="services" element={<Services />} />
            <Route path="journal" element={<Journal />} />
            <Route path="journal/:slug" element={<JournalPost />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="privacy" element={<Legal />} />
            <Route path="terms" element={<Legal />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route
            path="studio/*"
            element={
              <Suspense fallback={<RouteFallback />}>
                <Admin />
              </Suspense>
            }
          />
        </Routes>
      </div>
      {introActive && (
        <ErrorBoundary onError={() => setIntroActive(false)}>
          <Intro onDone={() => setIntroActive(false)} />
        </ErrorBoundary>
      )}
    </IntroContext.Provider>
  )
}
