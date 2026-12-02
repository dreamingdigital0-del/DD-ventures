import React from 'react'
import { Emblem } from '@/brand/Logo'

/** Branded stand-in used when a project has no cover image yet. Never a fake screenshot. */
export function Plate({ className = '' }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center overflow-hidden bg-graphite ${className}`} aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(70%_80%_at_70%_20%,rgb(185_161_107/0.14),transparent_70%)]" />
      <Emblem tone="dark" title={null} className="relative h-1/3 w-auto opacity-25" />
    </div>
  )
}
