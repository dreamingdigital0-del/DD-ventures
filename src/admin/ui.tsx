import React from 'react'
import type { ProjectStatus } from '@/lib/types'

export function StatusPill({ status }: { status: ProjectStatus }) {
  const map: Record<ProjectStatus, string> = {
    draft: 'bg-ivory/8 text-muted border-line-strong',
    ongoing: 'bg-gold/10 text-gold border-gold/40',
    completed: 'bg-success/10 text-success border-success/40',
    archived: 'bg-transparent text-muted/70 border-line',
  }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${map[status]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  )
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; size?: 'sm' | 'md' }
export function Btn({ variant = 'secondary', size = 'md', className = '', type = 'button', ...rest }: BtnProps) {
  const v = {
    primary: 'bg-ivory text-obsidian hover:bg-gold-soft',
    secondary: 'border border-line-strong text-ivory hover:border-ivory/40',
    ghost: 'text-muted hover:text-ivory hover:bg-ivory/5',
    danger: 'bg-danger text-obsidian hover:bg-danger/90',
  }[variant]
  const s = size === 'sm' ? 'h-8 px-3 text-xs' : 'h-10 px-4 text-sm'
  return <button type={type} {...rest} className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${v} ${s} ${className}`} />
}

export function Toggle({ on, onChange, label, disabled }: { on: boolean; onChange?: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange?.(!on)} className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-150 disabled:opacity-40 ${on ? 'bg-gold' : 'bg-ivory/15'}`}>
      <span className={`absolute top-1 left-1 h-4 w-4 rounded-full bg-ivory transition-transform duration-150 ease-[var(--ease-luxe)] ${on ? 'translate-x-5' : 'translate-x-0'}`} />
    </button>
  )
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-serif text-4xl leading-none sm:text-5xl">{title}</h1>
        {description && <p className="mt-3 max-w-xl text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export const fieldCls =
  'w-full rounded-md border border-line-strong bg-obsidian px-3 py-2.5 text-sm text-ivory placeholder:text-muted/70 transition-colors duration-150 focus:border-gold focus:outline-none'

export function Field({ label, hint, children, htmlFor }: { label: string; hint?: string; children: React.ReactNode; htmlFor?: string }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] text-ivory">{label}</label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  )
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error' | 'success'; children: React.ReactNode }) {
  const c = { info: 'border-line-strong text-ivory/80', error: 'border-danger/50 text-danger', success: 'border-success/50 text-success' }[tone]
  return <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-md border px-4 py-3 text-sm ${c}`}>{children}</div>
}

export function TagInput({ value, onChange, label, placeholder }: { value: string[]; onChange: (v: string[]) => void; label: string; placeholder?: string }) {
  const [draft, setDraft] = React.useState('')
  const add = () => {
    const parts = draft.split(',').map((s) => s.trim()).filter(Boolean)
    if (parts.length) onChange([...value, ...parts.filter((p) => !value.includes(p))])
    setDraft('')
  }
  return (
    <div className="rounded-md border border-line-strong bg-obsidian p-2 focus-within:border-gold">
      <div className="flex flex-wrap gap-1.5">
        {value.map((t) => (
          <span key={t} className="inline-flex items-center gap-1 rounded-full bg-ivory/10 py-1 pr-1 pl-3 text-xs">
            {t}
            <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((x) => x !== t))} className="flex h-5 w-5 items-center justify-center rounded-full text-muted hover:bg-ivory/10 hover:text-ivory">×</button>
          </span>
        ))}
        <input
          aria-label={label}
          value={draft}
          placeholder={value.length ? '' : placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault()
              add()
            } else if (e.key === 'Backspace' && !draft && value.length) onChange(value.slice(0, -1))
          }}
          onBlur={add}
          className="min-w-[8rem] flex-1 bg-transparent px-2 py-1 text-sm text-ivory placeholder:text-muted/70 focus:outline-none"
        />
      </div>
    </div>
  )
}

export const fmtDate = (iso?: string | null) => (iso ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso)) : '—')
