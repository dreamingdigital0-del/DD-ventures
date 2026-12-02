import React, { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { Page } from '@/components/Page'
import { BUDGETS, FEATURES, PROJECT_TYPES, STYLES, TIMELINES } from '@/content/site'

type Method = 'whatsapp' | 'email'
type Form = {
  name: string
  method: Method
  contact: string
  projectType: string
  platform: 'wordpress' | 'custom' | 'not_sure'
  styles: string[]
  features: string[]
  budget: string
  timeline: string
  existingSite: string
  references: string
  message: string
  consent: boolean
  company: string // honeypot
}
type Errors = Partial<Record<keyof Form, string>>

const EMPTY: Form = { name: '', method: 'whatsapp', contact: '', projectType: '', platform: 'not_sure', styles: [], features: [], budget: '', timeline: '', existingSite: '', references: '', message: '', consent: false, company: '' }

const field = 'w-full rounded-md border border-line-strong bg-transparent px-4 py-3.5 text-[15px] text-ivory placeholder:text-muted/70 transition-colors duration-150 focus:border-gold focus:outline-none aria-[invalid=true]:border-danger'
const labelCls = 'mb-2 block text-sm text-ivory'

function validate(f: Form): Errors {
  const e: Errors = {}
  if (f.name.trim().length < 2) e.name = 'Please tell us your name.'
  if (f.method === 'email') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.contact.trim())) e.contact = 'Enter a valid email address.'
  } else if (f.contact.replace(/\D/g, '').length < 8) e.contact = 'Enter your WhatsApp number with country code.'
  if (!f.projectType) e.projectType = 'Choose the closest match.'
  if (f.message.trim().length < 10) e.message = 'Tell us a little about what you want to build.'
  if (!f.consent) e.consent = 'Please agree so we can contact you about your project.'
  return e
}

function Chips({ options, value, onChange, label }: { options: string[]; value: string[]; onChange: (v: string[]) => void; label: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((o) => {
        const on = value.includes(o)
        return (
          <button
            key={o}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])}
            className={`rounded-full border px-4 py-2 text-[13px] transition-colors duration-200 ${on ? 'border-gold bg-gold/10 text-gold' : 'border-line-strong text-muted hover:border-ivory/40 hover:text-ivory'}`}
          >
            {o}
          </button>
        )
      })}
    </div>
  )
}

export default function Contact() {
  const [form, setForm] = useState<Form>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [phase, setPhase] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [serverMsg, setServerMsg] = useState('')
  const opened = useRef(Date.now())
  const statusRef = useRef<HTMLDivElement>(null)
  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  useEffect(() => {
    if (phase === 'done' || phase === 'error') statusRef.current?.focus()
  }, [phase])

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    const e = validate(form)
    setErrors(e)
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0]
      document.getElementById(`f-${first}`)?.focus()
      return
    }
    setPhase('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, elapsedMs: Date.now() - opened.current }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || data?.ok !== true) throw new Error(data?.error || 'The contact form is not available right now. Please try again later.')
      setPhase('done')
    } catch (err) {
      setServerMsg(err instanceof Error && err.message !== 'Failed to fetch' ? err.message : 'We could not send your request. Please try again in a moment.')
      setPhase('error')
    }
  }

  const err = (k: keyof Form) => (errors[k] ? <p id={`e-${k}`} className="mt-2 text-[13px] text-danger">{errors[k]}</p> : null)
  const aria = (k: keyof Form) => ({ id: `f-${k}`, 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `e-${k}` : undefined })

  return (
    <Page title="Start a project" description="Tell Digital Dynasty Ventures about your project: the type of site, the style you want and how you would like us to reach you." path="/contact">
      <section className="mx-auto grid max-w-[1440px] gap-16 px-5 pt-16 pb-28 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12 lg:pt-24">
        <div className="lg:col-span-5">
          <h1 className="font-serif text-6xl leading-[0.92] sm:text-8xl">Start a project</h1>
          <p className="mt-8 max-w-sm text-lg leading-relaxed text-ivory/75">Tell us what you want to build. We will contact you on WhatsApp or by email, whichever you prefer.</p>
          <ul className="mt-12 max-w-sm space-y-4 border-t border-line pt-8 text-sm text-muted">
            <li>The more you tell us about the style and goals, the more useful our first reply will be.</li>
            <li>Not sure about WordPress or custom code? Leave it as “Not sure” and we will recommend one.</li>
          </ul>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          {phase === 'done' ? (
            <div ref={statusRef} tabIndex={-1} role="status" className="rounded-md border border-line-strong p-10 outline-none">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold text-obsidian"><Check size={22} /></span>
              <h2 className="mt-8 font-serif text-4xl">Thank you. We have your request.</h2>
              <p className="mt-4 text-muted">We will contact you on {form.method === 'whatsapp' ? 'WhatsApp' : 'email'} soon.</p>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-10">
              <div className="space-y-6">
                <div>
                  <label htmlFor="f-name" className={labelCls}>Your name</label>
                  <input {...aria('name')} className={field} autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} />
                  {err('name')}
                </div>
                <fieldset>
                  <legend className={labelCls}>How should we reach you?</legend>
                  <div className="flex gap-2" role="radiogroup">
                    {(['whatsapp', 'email'] as Method[]).map((m) => (
                      <button key={m} type="button" role="radio" aria-checked={form.method === m} onClick={() => set('method', m)} className={`rounded-full border px-5 py-2.5 text-sm transition-colors duration-200 ${form.method === m ? 'border-gold bg-gold/10 text-gold' : 'border-line-strong text-muted hover:text-ivory'}`}>
                        {m === 'whatsapp' ? 'WhatsApp' : 'Email'}
                      </button>
                    ))}
                  </div>
                  <input
                    {...aria('contact')}
                    aria-label={form.method === 'whatsapp' ? 'WhatsApp number with country code' : 'Email address'}
                    className={`${field} mt-3`}
                    type={form.method === 'email' ? 'email' : 'tel'}
                    inputMode={form.method === 'email' ? 'email' : 'tel'}
                    autoComplete={form.method === 'email' ? 'email' : 'tel'}
                    placeholder={form.method === 'whatsapp' ? '+92 300 0000000' : 'you@example.com'}
                    value={form.contact}
                    onChange={(e) => set('contact', e.target.value)}
                  />
                  {err('contact')}
                </fieldset>
              </div>

              <div className="space-y-6">
                <div>
                  <label htmlFor="f-projectType" className={labelCls}>What do you need?</label>
                  <select {...aria('projectType')} className={`${field} appearance-none`} value={form.projectType} onChange={(e) => set('projectType', e.target.value)}>
                    <option value="" className="bg-obsidian">Choose one</option>
                    {PROJECT_TYPES.map((t) => <option key={t} className="bg-obsidian">{t}</option>)}
                  </select>
                  {err('projectType')}
                </div>
                <fieldset>
                  <legend className={labelCls}>Built with</legend>
                  <div className="flex flex-wrap gap-2" role="radiogroup">
                    {([['wordpress', 'WordPress'], ['custom', 'Custom code'], ['not_sure', 'Not sure']] as const).map(([v, l]) => (
                      <button key={v} type="button" role="radio" aria-checked={form.platform === v} onClick={() => set('platform', v)} className={`rounded-full border px-5 py-2.5 text-sm transition-colors duration-200 ${form.platform === v ? 'border-gold bg-gold/10 text-gold' : 'border-line-strong text-muted hover:text-ivory'}`}>{l}</button>
                    ))}
                  </div>
                </fieldset>
                <div><p className={labelCls}>The feeling you want</p><Chips label="Style" options={STYLES} value={form.styles} onChange={(v) => set('styles', v)} /></div>
                <div><p className={labelCls}>Features you expect</p><Chips label="Features" options={FEATURES} value={form.features} onChange={(v) => set('features', v)} /></div>
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="f-budget" className={labelCls}>Budget <span className="text-muted">(optional)</span></label>
                    <select id="f-budget" className={`${field} appearance-none`} value={form.budget} onChange={(e) => set('budget', e.target.value)}>
                      <option value="" className="bg-obsidian">Prefer not to say</option>
                      {BUDGETS.map((t) => <option key={t} className="bg-obsidian">{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="f-timeline" className={labelCls}>Timeline <span className="text-muted">(optional)</span></label>
                    <select id="f-timeline" className={`${field} appearance-none`} value={form.timeline} onChange={(e) => set('timeline', e.target.value)}>
                      <option value="" className="bg-obsidian">Not decided</option>
                      {TIMELINES.map((t) => <option key={t} className="bg-obsidian">{t}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="f-existingSite" className={labelCls}>Existing website <span className="text-muted">(optional)</span></label>
                  <input id="f-existingSite" className={field} inputMode="url" placeholder="https://" value={form.existingSite} onChange={(e) => set('existingSite', e.target.value)} />
                </div>
                <div>
                  <label htmlFor="f-references" className={labelCls}>Websites you admire <span className="text-muted">(optional)</span></label>
                  <input id="f-references" className={field} placeholder="Links, separated by commas" value={form.references} onChange={(e) => set('references', e.target.value)} />
                </div>
                <div>
                  <label htmlFor="f-message" className={labelCls}>Tell us about the project</label>
                  <textarea {...aria('message')} rows={5} className={`${field} resize-y`} value={form.message} onChange={(e) => set('message', e.target.value)} />
                  {err('message')}
                </div>
              </div>

              {/* Honeypot: hidden from people, tempting to bots */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label>Company website<input tabIndex={-1} autoComplete="off" value={form.company} onChange={(e) => set('company', e.target.value)} /></label>
              </div>

              <div>
                <label className="flex cursor-pointer items-start gap-3 text-sm text-muted">
                  <input id="f-consent" type="checkbox" checked={form.consent} onChange={(e) => set('consent', e.target.checked)} aria-invalid={!!errors.consent} className="mt-0.5 h-4 w-4 accent-[#b9a16b]" />
                  <span>I agree that Digital Dynasty Ventures may store these details and contact me about my project. See the <a href="/privacy" className="text-ivory underline underline-offset-4">Privacy Policy</a>.</span>
                </label>
                {err('consent')}
              </div>

              <div ref={statusRef} tabIndex={-1} role="alert" className="outline-none">
                {phase === 'error' && <p className="text-sm text-danger">{serverMsg}</p>}
              </div>

              <button type="submit" disabled={phase === 'sending'} className="group flex w-full items-center justify-center gap-3 rounded-full bg-ivory px-8 py-4 text-sm font-medium text-obsidian transition-colors duration-200 hover:bg-gold-soft disabled:cursor-wait disabled:opacity-60 sm:w-auto">
                {phase === 'sending' ? 'Sending…' : 'Send request'}
                {phase !== 'sending' && <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />}
              </button>
            </form>
          )}
        </div>
      </section>
    </Page>
  )
}
