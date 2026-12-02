import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Page } from '@/components/Page'

const UPDATED = '28 November 2026'

/** DRAFT policy text describing how this site actually behaves. Have it reviewed before launch and keep it in sync with real practice. */
const DOCS = {
  privacy: {
    title: 'Privacy Policy',
    intro: 'This policy explains what personal information Digital Dynasty Ventures collects through this website, why, and the choices you have.',
    sections: [
      { h: 'Information we collect', p: 'When you send a project request we collect what you enter: your name, your preferred contact method and the WhatsApp number or email address you provide, project preferences (type, style, features, budget, timeline), any links you share and your message. To limit spam we also store a one-way hash of your network address; we do not store the address itself.' },
      { h: 'How we use it', p: 'We use these details only to contact you about your project and to prepare a proposal. We do not sell personal information and we do not use it for unrelated marketing.' },
      { h: 'Where it is stored', p: 'Requests are saved in a database and a notification is sent to the studio by email. These services are provided by our infrastructure and email providers, who process the data on our behalf. This website is hosted by a third-party hosting provider, which may keep standard server logs.' },
      { h: 'Retention', p: 'We keep project requests for as long as needed to respond and for a reasonable period afterwards, then delete them unless we begin working together.' },
      { h: 'Your rights', p: 'You may ask us to access, correct or delete the information you sent. Contact us through the project request form and refer to this policy.' },
      { h: 'Cookies and analytics', p: 'This website does not use advertising cookies and currently runs no analytics. It stores a small flag in your browser session so the welcome animation is not repeated.' },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    intro: 'These terms govern your use of the Digital Dynasty Ventures website. Work for clients is covered by a separate written agreement.',
    sections: [
      { h: 'Use of this website', p: 'You may browse and share this website for personal and informational purposes. You may not misuse it, attempt to disrupt it, or access it by automated means without permission.' },
      { h: 'Intellectual property', p: 'The design, text, code and brand of this website belong to Digital Dynasty Ventures. Project imagery and names belong to their respective owners and are shown to illustrate our work.' },
      { h: 'Portfolio content', p: 'Projects shown here are examples of our work. Trademarks and brand names remain the property of their respective owners. Some projects are presented from screenshots because the original site may have changed or gone offline.' },
      { h: 'No warranty', p: 'The website is provided as is. We aim to keep information accurate and current but cannot guarantee it is complete or error-free.' },
      { h: 'Limitation of liability', p: 'To the extent permitted by law, we are not liable for any loss arising from use of this website or reliance on its content.' },
      { h: 'Changes', p: 'We may update these terms from time to time. The date at the top of this page shows when they were last revised.' },
    ],
  },
}

export default function Legal() {
  const { pathname } = useLocation()
  const key = pathname.startsWith('/terms') ? 'terms' : 'privacy'
  const doc = DOCS[key]
  return (
    <Page title={doc.title} path={`/${key}`}>
      <section className="mx-auto max-w-[1440px] px-5 pt-16 sm:px-8 lg:px-12 lg:pt-24">
        <div className="flex gap-6 text-sm">
          {(['privacy', 'terms'] as const).map((d) => (
            <Link key={d} to={`/${d}`} aria-current={key === d ? 'page' : undefined} className={`border-b pb-1 transition-colors duration-150 ${key === d ? 'border-gold text-ivory' : 'border-transparent text-muted hover:text-ivory'}`}>{DOCS[d].title}</Link>
          ))}
        </div>
        <h1 className="mt-10 font-serif text-6xl leading-[0.95] sm:text-8xl">{doc.title}</h1>
        <p className="mt-6 text-sm text-muted">Last updated {UPDATED}</p>
      </section>
      <section className="mx-auto grid max-w-[1440px] gap-12 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12 lg:py-24">
        <nav aria-label="On this page" className="hidden lg:col-span-3 lg:block">
          <ol className="sticky top-10 space-y-3 border-l border-line pl-5 text-sm">
            {doc.sections.map((s, i) => <li key={s.h}><a href={`#s-${i}`} className="text-muted transition-colors duration-150 hover:text-ivory">{s.h}</a></li>)}
          </ol>
        </nav>
        <article className="max-w-2xl lg:col-span-7 lg:col-start-5">
          <p className="text-lg leading-relaxed text-ivory/80">{doc.intro}</p>
          {doc.sections.map((s, i) => (
            <section key={s.h} id={`s-${i}`} className="mt-14 border-t border-line pt-8">
              <h2 className="font-serif text-3xl">{s.h}</h2>
              <p className="mt-4 text-base leading-[1.8] text-muted">{s.p}</p>
            </section>
          ))}
        </article>
      </section>
    </Page>
  )
}
