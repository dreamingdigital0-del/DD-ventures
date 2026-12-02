import React, { useEffect, useState } from 'react'
import { Btn, Field, Notice, PageHeader, fieldCls } from '../ui'
import { useAsync } from '../hooks'
import { changePassword, getSettings, saveSettings, type Settings } from '../api'

export default function SettingsPage() {
  const { data, error, loading } = useAsync(getSettings)
  const [s, setS] = useState<Settings>({ notification_email: '', whatsapp_number: '' })
  const [msg, setMsg] = useState<{ tone: 'error' | 'success'; text: string } | null>(null)
  useEffect(() => { if (data) setS(data) }, [data])
  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (s.notification_email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.notification_email)) return setMsg({ tone: 'error', text: 'Enter a valid email address.' })
    try { await saveSettings(s); setMsg({ tone: 'success', text: 'Settings saved.' }) } catch (er) { setMsg({ tone: 'error', text: er instanceof Error ? er.message : 'Could not save.' }) }
  }
  const [pw, setPw] = useState({ current: '', next: '' })
  const [pwMsg, setPwMsg] = useState<{ tone: 'error' | 'success'; text: string } | null>(null)
  const savePw = async (e: React.FormEvent) => {
    e.preventDefault()
    try { await changePassword(pw.current, pw.next); setPw({ current: '', next: '' }); setPwMsg({ tone: 'success', text: 'Password changed.' }) } catch (er) { setPwMsg({ tone: 'error', text: er instanceof Error ? er.message : 'Could not change password.' }) }
  }
  return (
    <div className="max-w-xl space-y-14">
    <form onSubmit={save} className="space-y-8">
      <PageHeader title="Settings" description="Private. These values are never shown on the public website." />
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
      {loading ? <p className="text-sm text-muted" role="status">Loading…</p> : (
        <>
          <Field label="Send new inquiries to (Gmail or any email)" hint="The contact form emails a copy of each request here. Needs RESEND_API_KEY on the server; without it, requests are still saved under Inquiries." htmlFor="ne"><input id="ne" type="email" className={fieldCls} value={s.notification_email} onChange={(e) => setS({ ...s, notification_email: e.target.value })} /></Field>
          <Field label="Studio WhatsApp number" hint="For your own reference. Not displayed anywhere on the site." htmlFor="wa"><input id="wa" type="tel" className={fieldCls} value={s.whatsapp_number} onChange={(e) => setS({ ...s, whatsapp_number: e.target.value })} /></Field>
          <Btn type="submit" variant="primary">Save settings</Btn>
        </>
      )}
    </form>
    <form onSubmit={savePw} className="space-y-6 border-t border-line pt-10">
      <h2 className="font-serif text-3xl">Change password</h2>
      {pwMsg && <Notice tone={pwMsg.tone}>{pwMsg.text}</Notice>}
      <Field label="Current password" htmlFor="cp"><input id="cp" type="password" autoComplete="current-password" className={fieldCls} value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></Field>
      <Field label="New password" hint="At least 10 characters." htmlFor="np"><input id="np" type="password" autoComplete="new-password" className={fieldCls} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></Field>
      <Btn type="submit" variant="primary" disabled={!pw.current || pw.next.length < 10}>Change password</Btn>
    </form>
    </div>
  )
}
