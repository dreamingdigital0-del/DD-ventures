import React, { useState } from 'react'
import { Btn, Field, Notice, PageHeader, fieldCls } from '../ui'
import { useAsync } from '../hooks'
import { deleteCategory, listCategories, upsertCategory } from '../api'
import { slugify } from '@/lib/types'

export default function Categories() {
  const { data, error, loading, reload } = useAsync(listCategories)
  const [label, setLabel] = useState('')
  const [msg, setMsg] = useState<{ tone: 'error' | 'success'; text: string } | null>(null)
  const run = async (fn: () => Promise<void>, ok: string) => {
    try { await fn(); setMsg({ tone: 'success', text: ok }); reload() } catch (e) { setMsg({ tone: 'error', text: e instanceof Error ? e.message : 'Failed.' }) }
  }
  return (
    <div className="max-w-2xl space-y-8">
      <PageHeader title="Categories" description="Used to group and filter projects on the public Work page." />
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
      {loading ? <p className="text-sm text-muted" role="status">Loading…</p> : (
        <ul className="divide-y divide-line border-y border-line">
          {(data ?? []).map((c) => (
            <li key={c.id} className="flex items-center gap-3 py-3">
              <input aria-label={`Name of ${c.id}`} defaultValue={c.label} className={`${fieldCls} flex-1`} onBlur={(e) => e.target.value.trim() && e.target.value !== c.label && run(() => upsertCategory({ ...c, label: e.target.value.trim() }), 'Renamed.')} />
              <input aria-label={`Order of ${c.id}`} type="number" defaultValue={c.sort} className={`${fieldCls} w-20`} onBlur={(e) => Number(e.target.value) !== c.sort && run(() => upsertCategory({ ...c, sort: Number(e.target.value) || 0 }), 'Order saved.')} />
              <Btn size="sm" variant="ghost" onClick={() => run(() => deleteCategory(c.id), 'Category removed.')}>Remove</Btn>
            </li>
          ))}
        </ul>
      )}
      <form className="flex items-end gap-3" onSubmit={(e) => { e.preventDefault(); const id = slugify(label); if (!id) return; run(() => upsertCategory({ id, label: label.trim(), sort: ((data?.at(-1)?.sort ?? 0) + 10) }), 'Category added.').then(() => setLabel('')) }}>
        <div className="flex-1"><Field label="New category" htmlFor="newcat"><input id="newcat" className={fieldCls} value={label} onChange={(e) => setLabel(e.target.value)} /></Field></div>
        <Btn type="submit" variant="primary" disabled={!label.trim()}>Add</Btn>
      </form>
      <p className="text-xs text-muted">A category that is still used by a project cannot be removed. Reassign those projects first.</p>
    </div>
  )
}
