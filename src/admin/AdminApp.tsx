import React, { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, Route, Routes, useNavigate } from 'react-router-dom'
import { ExternalLink, FolderKanban, Image as ImageIcon, Inbox, NotebookPen, LayoutDashboard, LogOut, Menu, Plus, Settings as Cog, Tags, X } from 'lucide-react'
import { useSeo } from '@/lib/seo'
import { Emblem } from '@/brand/Logo'
import { AuthProvider, useAuth } from './auth'
import { Btn, Notice, fieldCls } from './ui'
import Overview from './pages/Overview'
import Projects from './pages/Projects'
import ProjectEditor from './pages/ProjectEditor'
import Categories from './pages/Categories'
import Inquiries from './pages/Inquiries'
import SettingsPage from './pages/Settings'
import Preview from './pages/Preview'
import Journal from './pages/Journal'
import PostEditor from './pages/PostEditor'
import Screenshots from './pages/Screenshots'

function NotConnected() {
  useSeo({ title: 'Studio', noindex: true })
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-16 text-ivory">
      <Emblem tone="dark" title={null} className="h-10 w-auto self-start" />
      <h1 className="mt-8 font-serif text-5xl">Studio is not connected yet</h1>
      <p className="mt-4 text-muted">The admin needs the Neon database and a session secret on the server. Nothing can be saved or published until they are connected, and no sign-in is offered in the meantime.</p>
      <ol className="mt-8 list-decimal space-y-2 pl-5 text-sm text-ivory/80">
        <li>Connect a Neon database to the Vercel project and run <code className="text-gold">db/0001_init.sql</code> in the Neon SQL editor.</li>
        <li>Add <code className="text-gold">SESSION_SECRET</code> to the Vercel environment variables, then redeploy.</li>
        <li>Create your admin account with the SQL in the README.</li>
      </ol>
      <p className="mt-4 text-xs text-muted">Running locally with plain <code>npm run dev</code> has no server functions, so this page is expected there. Use <code>vercel dev</code> to test them.</p>
      <Link to="/" className="mt-10 text-sm text-muted underline underline-offset-4 hover:text-ivory">Back to the website</Link>
    </div>
  )
}

function Login() {
  useSeo({ title: 'Studio sign in', noindex: true })
  const { status, signIn } = useAuth()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  if (status === 'in') return <Navigate to="/studio" replace />
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setErr('')
    const r = await signIn(email.trim(), password)
    setBusy(false)
    if (r) setErr(r)
    else nav('/studio', { replace: true })
  }
  return (
    <div className="flex min-h-screen items-center justify-center px-6 text-ivory">
      <form onSubmit={submit} className="w-full max-w-sm space-y-5">
        <Emblem tone="dark" title="Digital Dynasty Ventures" className="h-10 w-auto" />
        <h1 className="font-serif text-4xl">Studio sign in</h1>
        <label className="block text-sm">Email<input className={`${fieldCls} mt-1.5`} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="block text-sm">Password<input className={`${fieldCls} mt-1.5`} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {err && <Notice tone="error">{err}</Notice>}
        <Btn type="submit" variant="primary" className="w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Btn>
      </form>
    </div>
  )
}

function Gate() {
  const { status } = useAuth()
  if (status === 'unconfigured') return <NotConnected />
  return <Outlet />
}

function Guard() {
  const { status } = useAuth()
  if (status === 'loading') return <div className="flex min-h-screen items-center justify-center text-sm text-muted" role="status">Loading…</div>
  if (status !== 'in') return <Navigate to="/studio/login" replace />
  return <Outlet />
}

const links = [
  { to: '/studio', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/studio/projects', label: 'Projects', icon: FolderKanban, end: false },
  { to: '/studio/journal', label: 'Journal', icon: NotebookPen, end: false },
  { to: '/studio/screenshots', label: 'Screenshots', icon: ImageIcon, end: false },
  { to: '/studio/categories', label: 'Categories', icon: Tags, end: false },
  { to: '/studio/inquiries', label: 'Inquiries', icon: Inbox, end: false },
  { to: '/studio/settings', label: 'Settings', icon: Cog, end: false },
]

function Shell() {
  useSeo({ title: 'Studio', noindex: true })
  const { email, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const nav = (
    <nav aria-label="Studio" className="flex flex-col gap-1">
      {links.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${isActive ? 'bg-ivory/8 text-ivory' : 'text-muted hover:text-ivory'}`}>
          <Icon size={16} /> {label}
        </NavLink>
      ))}
    </nav>
  )
  return (
    <div className="min-h-screen bg-obsidian text-ivory lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="hidden border-r border-line p-5 lg:flex lg:flex-col lg:justify-between">
        <div>
          <Emblem tone="dark" title="Digital Dynasty Ventures" className="mb-8 h-8 w-auto" />
          {nav}
        </div>
        <div className="space-y-2 text-xs text-muted">
          <p className="truncate">{email}</p>
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-ivory"><ExternalLink size={13} /> View website</a>
          <button onClick={signOut} className="flex items-center gap-2 hover:text-ivory"><LogOut size={13} /> Sign out</button>
        </div>
      </aside>
      <div className="flex items-center justify-between border-b border-line px-5 py-3 lg:hidden">
        <Emblem tone="dark" title="Digital Dynasty Ventures" className="h-7 w-auto" />
        <button onClick={() => setOpen((o) => !o)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <div className="border-b border-line p-4 lg:hidden">
          {nav}
          <button onClick={signOut} className="mt-3 flex items-center gap-2 px-3 text-sm text-muted"><LogOut size={14} /> Sign out</button>
        </div>
      )}
      <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
        <Outlet />
        <Link to="/studio/projects/new" className="fixed right-5 bottom-5 flex h-12 w-12 items-center justify-center rounded-full bg-ivory text-obsidian shadow-lg hover:bg-gold-soft lg:hidden" aria-label="Add project"><Plus /></Link>
      </main>
    </div>
  )
}

export default function AdminApp() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<Gate />}>
        <Route path="login" element={<Login />} />
        <Route element={<Guard />}>
          <Route path="preview/:id" element={<Preview />} />
          <Route element={<Shell />}>
            <Route index element={<Overview />} />
            <Route path="projects" element={<Projects />} />
            <Route path="projects/new" element={<ProjectEditor />} />
            <Route path="projects/:id" element={<ProjectEditor />} />
            <Route path="journal" element={<Journal />} />
            <Route path="journal/new" element={<PostEditor />} />
            <Route path="journal/:id" element={<PostEditor />} />
            <Route path="screenshots" element={<Screenshots />} />
            <Route path="categories" element={<Categories />} />
            <Route path="inquiries" element={<Inquiries />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>
        </Route>
        <Route path="*" element={<Navigate to="/studio" replace />} />
      </Routes>
    </AuthProvider>
  )
}
