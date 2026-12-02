import React, { useId } from 'react'
import { BRAND } from './logoData'

type Tone = 'dark' | 'light'
const ink = (t: Tone) => (t === 'dark' ? '#F6F7F4' : '#090B0A')
const ventures = (t: Tone, gid: string) => (t === 'dark' ? `url(#${gid})` : '#7A6736')

function Gold({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#E4D6AE" />
      <stop offset=".5" stopColor="#B9A16B" />
      <stop offset="1" stopColor="#8C7745" />
    </linearGradient>
  )
}

/** The DD emblem. `tone` is the background it sits on: dark → ivory ink, light → obsidian ink. */
export function Emblem({ tone = 'dark', className, title = 'Digital Dynasty Ventures' }: { tone?: Tone; className?: string; title?: string | null }) {
  const gid = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 72 64" className={className} role={title ? 'img' : undefined} aria-label={title ?? undefined} aria-hidden={title ? undefined : true} focusable="false">
      <defs>
        <Gold id={gid} />
      </defs>
      <path d={BRAND.D1} fill="none" stroke={ink(tone)} strokeWidth={BRAND.stroke} strokeLinejoin="miter" />
      <path d={BRAND.D2} fill="none" stroke={`url(#${gid})`} strokeWidth={BRAND.stroke} strokeLinejoin="miter" />
    </svg>
  )
}

/** Primary lockup: emblem + "Digital Dynasty / VENTURES" outlined from the brand typefaces. */
export function Logo({ tone = 'dark', className, title = 'Digital Dynasty Ventures' }: { tone?: Tone; className?: string; title?: string | null }) {
  const gid = useId().replace(/:/g, '')
  return (
    <svg viewBox={`0 0 ${BRAND.lockW} ${BRAND.lockH}`} className={className} role={title ? 'img' : undefined} aria-label={title ?? undefined} aria-hidden={title ? undefined : true} focusable="false">
      <defs>
        <Gold id={gid} />
      </defs>
      <path d={BRAND.D1} fill="none" stroke={ink(tone)} strokeWidth={BRAND.stroke} strokeLinejoin="miter" />
      <path d={BRAND.D2} fill="none" stroke={`url(#${gid})`} strokeWidth={BRAND.stroke} strokeLinejoin="miter" />
      <path transform={`translate(${BRAND.tx} ${BRAND.asc})`} d={BRAND.ddPath} fill={ink(tone)} />
      <path transform={`translate(${BRAND.tx + 1} ${BRAND.asc + 22})`} d={BRAND.venPath} fill={ventures(tone, gid)} />
    </svg>
  )
}
