// Run: LOCAL_PG_URL=postgres://... SESSION_SECRET=... npx tsx tests/api.test.ts
import auth from '../api/auth'
import admin from '../api/admin'
import pub from '../api/public'
import contact from '../api/contact'
import sitemap from '../api/sitemap'

type R = { status: number; body: any; headers: Record<string, any> }
async function call(h: any, method: string, body?: any, headers: Record<string, string> = {}, ip = '1.2.3.4'): Promise<R> {
  const out: R = { status: 200, body: null, headers: {} }
  const req: any = { method, body, headers: { host: 'site.test', 'x-forwarded-for': ip, ...headers }, socket: {} }
  const res: any = {
    setHeader: (k: string, v: any) => { out.headers[k.toLowerCase()] = v },
    status(c: number) { out.status = c; return res },
    json(b: any) { out.body = b; return res },
    send(b: any) { out.body = b; return res },
  }
  await h(req, res)
  return out
}
const ORIGIN = { origin: 'https://site.test', 'content-type': 'application/json' }
let pass = 0, fail = 0
const ok = (name: string, cond: boolean, extra?: any) => { cond ? pass++ : fail++; console.log(cond ? '  ok  ' : ' FAIL ', name, cond ? '' : JSON.stringify(extra)) }

const { default: pg } = await import('pg')
const pool = new pg.Pool({ connectionString: process.env.LOCAL_PG_URL })
await pool.query('truncate admins, login_attempts, projects, inquiries restart identity cascade')
await pool.query("insert into admins (email, password_hash) values ('Boss@Example.com', crypt('correct-horse-battery', gen_salt('bf', 12)))")

console.log('auth')
let r = await call(auth, 'GET')
ok('status: configured, not authenticated', r.body.configured && !r.body.authenticated, r.body)
r = await call(auth, 'POST', { action: 'login', email: 'boss@example.com', password: 'wrong' }, ORIGIN)
ok('wrong password → 401', r.status === 401, r)
r = await call(auth, 'POST', { action: 'login', email: 'nobody@example.com', password: 'x' }, ORIGIN)
ok('unknown email → 401', r.status === 401)
r = await call(auth, 'POST', { action: 'login', email: 'boss@example.com', password: 'correct-horse-battery' }, { 'content-type': 'application/json', origin: 'https://evil.test' })
ok('cross-origin login blocked', r.status === 403, r.status)
r = await call(auth, 'POST', { action: 'login', email: 'BOSS@example.com', password: 'correct-horse-battery' }, ORIGIN)
ok('correct login (case-insensitive email) → 200', r.status === 200 && r.body.ok, r)
const setCookie = String(r.headers['set-cookie'])
ok('cookie is HttpOnly, Secure, SameSite=Strict', /HttpOnly/.test(setCookie) && /Secure/.test(setCookie) && /SameSite=Strict/.test(setCookie), setCookie)
const cookie = setCookie.split(';')[0]
r = await call(auth, 'GET', undefined, { cookie })
ok('session recognised', r.body.authenticated && r.body.email === 'Boss@Example.com', r.body)
r = await call(auth, 'GET', undefined, { cookie: cookie.slice(0, -3) + 'abc' })
ok('tampered cookie rejected', !r.body.authenticated)
for (let i = 0; i < 8; i++) await call(auth, 'POST', { action: 'login', email: 'boss@example.com', password: 'nope' }, ORIGIN, '9.9.9.9')
r = await call(auth, 'POST', { action: 'login', email: 'boss@example.com', password: 'correct-horse-battery' }, ORIGIN, '9.9.9.9')
ok('brute force throttled → 429', r.status === 429, r.status)

console.log('admin')
const A = { ...ORIGIN, cookie }
r = await call(admin, 'POST', { op: 'projects.list' }, ORIGIN)
ok('no session → 401', r.status === 401)
r = await call(admin, 'POST', { op: 'projects.list' }, { ...A, origin: 'https://evil.test' })
ok('cross-origin admin call → 403', r.status === 403)
const base = { title: 'Sample Site', slug: 'sample-site', category: 'websites', status: 'completed', summary: 'A test project', objectives: ['a', 'b'], services: ['Design'], technologies: ['WordPress'], gallery: [{ src: 'https://x.test/a.webp', kind: 'desktop', caption: 'Home' }], featured: false, published: true, sort_order: 5, live_url: 'https://example.com' }
r = await call(admin, 'POST', { op: 'projects.save', row: base }, A)
ok('create project', r.status === 200 && r.body.slug === 'sample-site' && r.body.published === true && r.body.gallery[0].kind === 'desktop' && r.body.objectives.length === 2, r)
const id = r.body.id
r = await call(admin, 'POST', { op: 'projects.save', row: base }, A)
ok('duplicate slug → friendly 400', r.status === 400 && /slug/.test(r.body.error), r)
r = await call(admin, 'POST', { op: 'projects.save', row: { ...base, slug: 'Bad Slug' } }, A)
ok('invalid slug rejected', r.status === 400)
r = await call(admin, 'POST', { op: 'projects.save', row: { ...base, slug: 'x2', live_url: 'javascript:alert(1)' } }, A)
ok('javascript: URL rejected', r.status === 400, r.body)
r = await call(admin, 'POST', { op: 'projects.save', row: { ...base, slug: 'x3', gallery: [{ src: 'javascript:1', kind: 'desktop' }] } }, A)
ok('bad gallery URL rejected', r.status === 400)
r = await call(admin, 'POST', { op: 'projects.save', row: { ...base, slug: 'draft-one', status: 'draft', published: true } }, A)
ok('draft can never be published (forced false)', r.status === 200 && r.body.published === false, r.body)
const draftId = r.body.id
r = await call(admin, 'POST', { op: 'projects.patch', id: draftId, published: true }, A)
ok('patch cannot publish a draft', r.status === 400, r)
r = await call(admin, 'POST', { op: 'projects.save', id, row: { ...base, title: 'Renamed', featured: true } }, A)
ok('update project', r.status === 200 && r.body.title === 'Renamed' && r.body.featured === true, r.body)
r = await call(admin, 'POST', { op: 'projects.save', row: { ...base, slug: "o'hara-\"; drop table projects;--", title: "Robert'); DROP TABLE projects;--" } }, A)
ok('SQL-ish input does not execute', (await pool.query('select count(*)::int n from projects')).rows[0].n >= 2)

console.log('public')
r = await call(pub, 'GET')
ok('public shows only published live projects', r.status === 200 && r.body.projects.length === 1 && r.body.projects[0].slug === 'sample-site' && r.body.categories.length >= 6, r.body.projects?.map((p: any) => p.slug))
ok('public cache headers set', /s-maxage/.test(String(r.headers['cache-control'])))
r = await call(sitemap, 'GET')
ok('sitemap lists project', String(r.body).includes('/work/sample-site') && !String(r.body).includes('draft-one'))

console.log('categories / settings / account')
r = await call(admin, 'POST', { op: 'categories.upsert', id: 'games', label: 'Games', sort_order: 70 }, A)
ok('add category', r.status === 200)
r = await call(admin, 'POST', { op: 'categories.delete', id: 'websites' }, A)
ok('cannot delete category in use', r.status === 400 && /in use/.test(r.body.error), r.body)
r = await call(admin, 'POST', { op: 'settings.save', notification_email: 'me@gmail.com', whatsapp_number: '+92 300 1' }, A)
ok('save settings', r.status === 200)
r = await call(admin, 'POST', { op: 'settings.save', notification_email: 'nope' }, A)
ok('bad email rejected', r.status === 400)
r = await call(admin, 'POST', { op: 'settings.get' }, A)
ok('read settings', r.body.notification_email === 'me@gmail.com', r.body)
r = await call(admin, 'POST', { op: 'account.changePassword', current: 'wrong', next: 'a-new-long-password' }, A)
ok('change password needs current', r.status === 400)
r = await call(admin, 'POST', { op: 'account.changePassword', current: 'correct-horse-battery', next: 'a-new-long-password' }, A)
ok('change password', r.status === 200)
r = await call(auth, 'POST', { action: 'login', email: 'boss@example.com', password: 'a-new-long-password' }, ORIGIN, '5.5.5.5')
ok('login with new password', r.status === 200)

console.log('contact')
const form = { name: 'Test User', method: 'email', contact: 'a@b.co', projectType: 'Online store', platform: 'wordpress', styles: ['Cinematic'], features: ['Online payments'], budget: '$3,000 – $10,000', timeline: 'Flexible', message: 'I want a cinematic store.', consent: true, company: '', elapsedMs: 9000 }
r = await call(contact, 'POST', { ...form, elapsedMs: 500 }, ORIGIN, '7.7.7.7')
ok('too-fast submission silently dropped', r.status === 200 && (await pool.query('select count(*)::int n from inquiries')).rows[0].n === 0)
r = await call(contact, 'POST', { ...form, company: 'spam.com' }, ORIGIN, '7.7.7.7')
ok('honeypot silently dropped', r.status === 200 && (await pool.query('select count(*)::int n from inquiries')).rows[0].n === 0)
r = await call(contact, 'POST', { ...form, consent: false }, ORIGIN, '7.7.7.7')
ok('no consent → 400', r.status === 400)
r = await call(contact, 'POST', { ...form, contact: 'not-an-email' }, ORIGIN, '7.7.7.7')
ok('bad email → 400', r.status === 400)
r = await call(contact, 'POST', form, ORIGIN, '7.7.7.7')
ok('valid submission saved', r.status === 200 && r.body.ok)
const inq = (await pool.query('select * from inquiries')).rows[0]
ok('inquiry stored correctly, ip not stored raw, email honestly "not_configured"', inq.name === 'Test User' && inq.platform === 'wordpress' && inq.styles[0] === 'Cinematic' && inq.ip_hash.length === 64 && !JSON.stringify(inq).includes('7.7.7.7') && inq.notify_status === 'not_configured', inq)
for (let i = 0; i < 6; i++) await call(contact, 'POST', form, ORIGIN, '7.7.7.7')
r = await call(contact, 'POST', form, ORIGIN, '7.7.7.7')
ok('contact rate-limited → 429', r.status === 429, r.status)
r = await call(admin, 'POST', { op: 'inquiries.list' }, A)
ok('admin lists inquiries', r.status === 200 && r.body.length >= 1)
r = await call(admin, 'POST', { op: 'inquiries.setStatus', id: inq.id, status: 'contacted' }, A)
ok('set inquiry status', r.status === 200)
r = await call(admin, 'POST', { op: 'projects.delete', id }, A)
ok('delete project', r.status === 200)

console.log(`\n${pass} passed, ${fail} failed`)
await pool.end()
process.exit(fail ? 1 : 0)
