import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { DEMO_PROJECTS, showDemo } from './demo'
import { DEFAULT_CATEGORIES, rowToProject, type Category, type Project, type ProjectRow } from './types'

type State = {
  projects: Project[]
  categories: Category[]
  loading: boolean
  error: boolean
  source: 'database' | 'demo' | 'none'
}

const Ctx = createContext<State>({ projects: [], categories: DEFAULT_CATEGORIES, loading: true, error: false, source: 'none' })

export function ProjectsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>({ projects: [], categories: DEFAULT_CATEGORIES, loading: true, error: false, source: 'none' })

  useEffect(() => {
    let alive = true
    const done = (s: Partial<State>) => alive && setState({ projects: [], categories: DEFAULT_CATEGORIES, loading: false, error: false, source: 'none', ...s })
    ;(async () => {
      try {
        const res = await fetch('/api/public', { headers: { Accept: 'application/json' } })
        const type = res.headers.get('content-type') ?? ''
        if (res.status === 503) return done({}) // database not connected yet: empty portfolio, no error
        if (!res.ok || !type.includes('json')) throw new Error('unavailable')
        const data = (await res.json()) as { projects: ProjectRow[]; categories: { id: string; label: string; sort_order: number }[] }
        const cats: Category[] = data.categories?.length ? data.categories.map((c) => ({ id: c.id, label: c.label, sort: c.sort_order })) : DEFAULT_CATEGORIES
        done({ projects: data.projects.map(rowToProject), categories: cats, source: 'database' })
      } catch {
        // No API reachable (e.g. plain `npm run dev`): show labelled samples in development only.
        if (showDemo()) done({ projects: DEMO_PROJECTS, source: 'demo' })
        else done({ error: true })
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  return <Ctx.Provider value={state}>{children}</Ctx.Provider>
}

export const useProjects = () => useContext(Ctx)

export function useCategoryLabel() {
  const { categories } = useProjects()
  return useMemo(() => (id: string) => categories.find((c) => c.id === id)?.label ?? id, [categories])
}
