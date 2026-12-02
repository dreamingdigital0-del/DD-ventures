import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

type Status = 'loading' | 'unconfigured' | 'out' | 'in'
type Ctx = { status: Status; email?: string; signIn: (email: string, password: string) => Promise<string | null>; signOut: () => Promise<void> }
const AuthCtx = createContext<Ctx>({ status: 'loading', signIn: async () => 'Not connected', signOut: async () => {} })

/** The server is the authority: this only mirrors what /api/auth reports (session cookie is HttpOnly). */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>('loading')
  const [email, setEmail] = useState<string>()

  const refresh = useCallback(async () => {
    try {
      const r = await fetch('/api/auth', { headers: { Accept: 'application/json' }, credentials: 'same-origin' })
      if (!(r.headers.get('content-type') ?? '').includes('json')) return setStatus('unconfigured')
      const d = await r.json()
      if (!d.configured) return setStatus('unconfigured')
      setEmail(d.email ?? undefined)
      setStatus(d.authenticated ? 'in' : 'out')
    } catch {
      setStatus('unconfigured')
    }
  }, [])
  useEffect(() => {
    refresh()
  }, [refresh])

  const signIn = async (e: string, p: string) => {
    try {
      const r = await fetch('/api/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ action: 'login', email: e, password: p }) })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) return d.error || 'Those details were not accepted.'
      setEmail(d.email)
      setStatus('in')
      return null
    } catch {
      return 'Could not reach the server.'
    }
  }
  const signOut = async () => {
    await fetch('/api/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ action: 'logout' }) }).catch(() => {})
    setStatus('out')
  }
  return <AuthCtx.Provider value={{ status, email, signIn, signOut }}>{children}</AuthCtx.Provider>
}

export const useAuth = () => useContext(AuthCtx)
