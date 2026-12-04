import React from 'react'

/**
 * Small, safe Markdown renderer for Journal posts. It builds React elements directly (no raw HTML is
 * ever injected), supports headings, paragraphs, lists, quotes, code, rules, images, links, bold, italic.
 */

const safeUrl = (u: string) => (/^(https?:\/\/|\/|#|mailto:)/i.test(u.trim()) ? u.trim() : '#')

function inline(text: string, key = ''): React.ReactNode[] {
  const out: React.ReactNode[] = []
  const re = /(!\[([^\]]*)\]\(([^)\s]+)\)|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`)/g
  let last = 0
  let m: RegExpExecArray | null
  let i = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const k = `${key}${i++}`
    if (m[2] !== undefined && m[3]) out.push(<img key={k} src={safeUrl(m[3])} alt={m[2]} loading="lazy" decoding="async" className="my-8 w-full rounded-sm" />)
    else if (m[4]) {
      const href = safeUrl(m[5])
      const external = /^https?:/i.test(href)
      out.push(<a key={k} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="text-gold underline decoration-gold/40 underline-offset-4 hover:decoration-gold">{inline(m[4], k)}</a>)
    } else if (m[6]) out.push(<strong key={k} className="font-semibold text-ivory">{m[6]}</strong>)
    else if (m[7]) out.push(<em key={k}>{m[7]}</em>)
    else if (m[8]) out.push(<code key={k} className="rounded bg-ivory/10 px-1.5 py-0.5 text-[0.9em]">{m[8]}</code>)
    last = m.index + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

export function Markdown({ source }: { source: string }) {
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  const blocks: React.ReactNode[] = []
  let i = 0
  let k = 0
  const isBlank = (s: string) => !s.trim()

  while (i < lines.length) {
    const line = lines[i]
    if (isBlank(line)) { i++; continue }

    const fence = line.match(/^```(\w*)/)
    if (fence) {
      const buf: string[] = []
      i++
      while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++])
      i++
      blocks.push(<pre key={k++} className="my-8 overflow-x-auto rounded-md border border-line bg-graphite p-5 text-[13px] leading-relaxed text-ivory/90"><code>{buf.join('\n')}</code></pre>)
      continue
    }
    const h = line.match(/^(#{1,3})\s+(.*)$/)
    if (h) {
      const level = h[1].length
      const cls = level === 1 ? 'mt-14 font-serif text-4xl sm:text-5xl' : level === 2 ? 'mt-14 font-serif text-3xl sm:text-4xl' : 'mt-10 font-serif text-2xl'
      blocks.push(React.createElement(`h${level === 1 ? 2 : level}`, { key: k++, className: cls }, inline(h[2], `h${k}`)))
      i++
      continue
    }
    if (/^(-{3,}|\*{3,})\s*$/.test(line)) { blocks.push(<hr key={k++} className="my-12 border-line" />); i++; continue }
    if (line.startsWith('>')) {
      const buf: string[] = []
      while (i < lines.length && lines[i].startsWith('>')) buf.push(lines[i++].replace(/^>\s?/, ''))
      blocks.push(<blockquote key={k++} className="my-8 border-l-2 border-gold pl-6 font-serif text-2xl leading-snug text-ivory/85 italic">{inline(buf.join(' '), `q${k}`)}</blockquote>)
      continue
    }
    const ul = line.match(/^\s*[-*]\s+/)
    const ol = line.match(/^\s*\d+[.)]\s+/)
    if (ul || ol) {
      const items: string[] = []
      const re = ul ? /^\s*[-*]\s+/ : /^\s*\d+[.)]\s+/
      while (i < lines.length && re.test(lines[i])) items.push(lines[i++].replace(re, ''))
      const Tag = ul ? 'ul' : 'ol'
      blocks.push(<Tag key={k++} className={`my-6 space-y-2 pl-6 text-lg leading-relaxed text-ivory/80 ${ul ? 'list-disc' : 'list-decimal'} marker:text-gold`}>{items.map((t, j) => <li key={j}>{inline(t, `l${k}${j}`)}</li>)}</Tag>)
      continue
    }
    const buf: string[] = []
    while (i < lines.length && !isBlank(lines[i]) && !/^(#{1,3}\s|```|>|\s*[-*]\s|\s*\d+[.)]\s)/.test(lines[i])) buf.push(lines[i++])
    blocks.push(<p key={k++} className="my-6 text-lg leading-[1.8] text-ivory/80">{inline(buf.join(' '), `p${k}`)}</p>)
  }
  return <div>{blocks}</div>
}
