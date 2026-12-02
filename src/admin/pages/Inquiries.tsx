import React, { useState } from 'react'
import { Btn, Notice, PageHeader, fieldCls, fmtDate } from '../ui'
import { useAsync } from '../hooks'
import { deleteInquiry, listInquiries, setInquiryStatus, type Inquiry } from '../api'

const NOTIFY: Record<Inquiry['notify_status'], string> = { sent: 'Email sent', failed: 'Email failed', not_configured: 'Email not configured', pending: 'Email pending' }

export default function Inquiries() {
  const { data, error, loading, reload } = useAsync(listInquiries)
  const [open, setOpen] = useState<string | null>(null)
  const [err, setErr] = useState('')
  const [filter, setFilter] = useState<'all' | Inquiry['status']>('all')
  const rows = (data ?? []).filter((i) => filter === 'all' || i.status === filter)
  const run = async (fn: () => Promise<void>) => { try { await fn(); setErr(''); reload() } catch (e) { setErr(e instanceof Error ? e.message : 'Failed.') } }
  const contactHref = (i: Inquiry) => (i.contact_method === 'email' ? `mailto:${i.contact_value}` : `https://wa.me/${i.contact_value.replace(/\D/g, '')}`)

  return (
    <div className="max-w-4xl space-y-8">
      <PageHeader title="Inquiries" description="Requests from the contact form. Contact details are visible only here." />
      {(error || err) && <Notice tone="error">{error || err}</Notice>}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
        {(['all', 'new', 'contacted', 'closed', 'spam'] as const).map((s) => <button key={s} aria-pressed={filter === s} onClick={() => setFilter(s)} className={`rounded-full px-3.5 py-1.5 text-xs capitalize ${filter === s ? 'bg-ivory text-obsidian' : 'border border-line-strong text-muted hover:text-ivory'}`}>{s}</button>)}
      </div>
      {loading ? <p className="text-sm text-muted" role="status">Loading…</p> : rows.length === 0 ? <p className="text-sm text-muted">No inquiries here yet.</p> : (
        <ul className="divide-y divide-line border-y border-line">
          {rows.map((i) => (
            <li key={i.id} className="py-4">
              <button className="flex w-full items-center justify-between gap-4 text-left" aria-expanded={open === i.id} onClick={() => setOpen(open === i.id ? null : i.id)}>
                <span className="min-w-0"><span className="block truncate">{i.name}{i.status === 'new' && <span className="ml-2 rounded-full bg-gold px-2 py-0.5 text-[10px] font-medium text-obsidian">New</span>}</span><span className="block truncate text-xs text-muted">{i.project_type || 'No type chosen'} · {i.contact_method === 'whatsapp' ? 'WhatsApp' : 'Email'}</span></span>
                <span className="shrink-0 text-xs text-muted">{fmtDate(i.created_at)}</span>
              </button>
              {open === i.id && (
                <div className="mt-5 space-y-4 text-sm">
                  <p className="whitespace-pre-wrap text-ivory/85">{i.message}</p>
                  <dl className="grid gap-x-8 gap-y-2 text-xs sm:grid-cols-2">
                    {([['Contact', i.contact_value], ['Built with', i.platform], ['Style', i.styles.join(', ')], ['Features', i.features.join(', ')], ['Budget', i.budget], ['Timeline', i.timeline], ['Existing site', i.existing_site], ['References', i.references_text], ['Notification', NOTIFY[i.notify_status]]] as [string, string | null][]).filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-muted">{k}</dt><dd className="text-ivory/90">{v}</dd></div>)}
                  </dl>
                  <div className="flex flex-wrap items-center gap-2">
                    <a href={contactHref(i)} target="_blank" rel="noopener noreferrer"><Btn variant="primary" size="sm">{i.contact_method === 'whatsapp' ? 'Open WhatsApp' : 'Send email'}</Btn></a>
                    <select aria-label="Status" className={`${fieldCls} w-36`} value={i.status} onChange={(e) => run(() => setInquiryStatus(i.id, e.target.value as Inquiry['status']))}>
                      <option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option><option value="spam">Spam</option>
                    </select>
                    <Btn size="sm" variant="ghost" onClick={() => confirm('Delete this inquiry permanently?') && run(() => deleteInquiry(i.id))}>Delete</Btn>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
