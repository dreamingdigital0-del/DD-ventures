import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { BRAND } from '@/brand/logoData'

const KEY = 'ddv-intro'
/** Auto-enter after this long if the visitor does nothing (ENTER appears at ~3s). */
const AUTO_ENTER_MS = 8000
let memory = false // fallback when sessionStorage is unavailable (private mode, blocked storage)

export function introSeen(): boolean {
  try {
    return sessionStorage.getItem(KEY) === 'done' || memory
  } catch {
    return memory
  }
}
function remember() {
  memory = true
  try {
    sessionStorage.setItem(KEY, 'done')
  } catch {
    /* storage blocked — memory fallback is enough for this tab */
  }
}
/** Plays once per browser session, only when the visit lands on the home page. `?intro=1` forces a replay. */
export function shouldPlayIntro(): boolean {
  if (typeof window === 'undefined') return false
  try {
    if (new URLSearchParams(window.location.search).get('intro') === '1') {
      memory = false
      sessionStorage.removeItem(KEY)
      return true
    }
  } catch {
    /* ignore */
  }
  return window.location.pathname === '/' && !introSeen()
}

const prefersReduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function Intro({ onDone }: { onDone: () => void }) {
  const reduce = prefersReduced()
  const [ready, setReady] = useState(reduce)
  const [leaving, setLeaving] = useState(false)
  const skipRef = useRef<HTMLButtonElement>(null)
  const enterRef = useRef<HTMLButtonElement>(null)
  const leaveTimer = useRef<number>()

  const finish = useCallback(() => {
    if (leaving) return
    remember()
    setLeaving(true)
    leaveTimer.current = window.setTimeout(onDone, reduce ? 0 : 800)
  }, [leaving, onDone, reduce])

  useEffect(() => {
    const t1 = reduce ? undefined : window.setTimeout(() => setReady(true), 3000)
    const t2 = reduce ? undefined : window.setTimeout(finish, AUTO_ENTER_MS)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => () => window.clearTimeout(leaveTimer.current), [])

  useEffect(() => {
    skipRef.current?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])
  useEffect(() => {
    if (ready && !reduce) enterRef.current?.focus()
  }, [ready, reduce])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') return finish()
    if (e.key === 'Tab') {
      const items = [skipRef.current, ready ? enterRef.current : null].filter(Boolean) as HTMLElement[]
      const i = items.indexOf(document.activeElement as HTMLElement)
      e.preventDefault()
      items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length]?.focus()
    }
  }

  const { D1, D2, ddPath, venPath, tx, asc, lockW, stroke } = BRAND
  const H = 64

  return (
    <div
      className="intro-root fixed inset-0 z-[100] flex flex-col items-center justify-center"
      data-leaving={leaving}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Digital Dynasty Ventures"
      onKeyDown={onKeyDown}
    >
      <div className="intro-glow pointer-events-none absolute inset-0" />

      <button
        ref={skipRef}
        onClick={finish}
        className="intro-skip absolute top-5 right-5 rounded-full px-4 py-2 text-[13px] text-muted transition-colors duration-200 hover:text-ivory sm:top-8 sm:right-10"
      >
        Skip intro
      </button>

      <svg
        viewBox={`-8 -8 ${lockW + 16} ${H + 16}`}
        className="relative w-[min(84vw,540px)]"
        role="img"
        aria-label="Digital Dynasty Ventures"
        overflow="visible"
      >
        <defs>
          <linearGradient id="ig" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E4D6AE" />
            <stop offset=".5" stopColor="#B9A16B" />
            <stop offset="1" stopColor="#8C7745" />
          </linearGradient>
          <linearGradient id="sweep" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#F3E6BF" stopOpacity="0" />
            <stop offset=".5" stopColor="#F3E6BF" stopOpacity=".95" />
            <stop offset="1" stopColor="#F3E6BF" stopOpacity="0" />
          </linearGradient>
          {/* Sweep only lights what is drawn: first the emblem, then the whole lockup */}
          <mask id="mEmblem" maskUnits="userSpaceOnUse" x="-8" y="-8" width={lockW + 16} height={H + 16}>
            <g fill="none" stroke="#fff" strokeWidth={stroke}>
              <path d={D1} />
              <path d={D2} />
            </g>
          </mask>
          <mask id="mAll" maskUnits="userSpaceOnUse" x="-8" y="-8" width={lockW + 16} height={H + 16}>
            <g fill="none" stroke="#fff" strokeWidth={stroke}>
              <path d={D1} />
              <path d={D2} />
            </g>
            <path transform={`translate(${tx} ${asc})`} d={ddPath} fill="#fff" />
            <path transform={`translate(${tx + 1} ${asc + 22})`} d={venPath} fill="#fff" />
          </mask>
        </defs>

        <g fill="none" strokeWidth={stroke} strokeLinejoin="miter">
          <path className="intro-draw" pathLength={1} d={D1} stroke="#F6F7F4" />
          <path className="intro-draw d2" pathLength={1} d={D2} stroke="url(#ig)" />
        </g>
        <g transform={`translate(${tx} ${asc})`}>
          <path className="intro-word" d={ddPath} fill="#F6F7F4" />
        </g>
        <g transform={`translate(${tx + 1} ${asc + 22})`}>
          <path className="intro-ventures" d={venPath} fill="url(#ig)" />
        </g>

        {!reduce && (
          <>
            <g mask="url(#mEmblem)">
              <g transform="skewX(-18)">
                <rect x="-40" y="-10" width="30" height={H + 20} fill="url(#sweep)">
                  <animateTransform attributeName="transform" type="translate" from="0 0" to="150 0" begin="1.3s" dur="0.9s" fill="freeze" calcMode="spline" keySplines="0.4 0 0.2 1" keyTimes="0;1" />
                </rect>
              </g>
            </g>
            <g mask="url(#mAll)">
              <g transform="skewX(-18)">
                <rect x="-40" y="-10" width="46" height={H + 20} fill="url(#sweep)">
                  <animateTransform attributeName="transform" type="translate" from="0 0" to={`${lockW + 90} 0`} begin="3.2s" dur="1.1s" fill="freeze" calcMode="spline" keySplines="0.4 0 0.2 1" keyTimes="0;1" />
                </rect>
              </g>
            </g>
          </>
        )}
      </svg>

      <div className="mt-14 h-12 sm:mt-16">
        <button
          ref={enterRef}
          onClick={finish}
          tabIndex={ready ? 0 : -1}
          aria-hidden={!ready}
          className={`${reduce ? '' : 'intro-cta'} group flex items-center gap-3 rounded-full border border-gold/60 px-9 py-3.5 text-sm font-medium tracking-[0.18em] text-ivory uppercase transition-colors duration-300 hover:border-gold hover:bg-gold hover:text-obsidian ${
            ready ? '' : 'pointer-events-none'
          }`}
        >
          Enter
          <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  )
}
