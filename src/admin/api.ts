import { postToRow, projectToRow, rowToPost, rowToProject, type Category, type Post, type PostRow, type Project, type ProjectRow } from '@/lib/types'

/** All admin calls go to one server endpoint that checks the session cookie on every request. */
async function rpc<T = any>(op: string, args: Record<string, unknown> = {}): Promise<T> {
  let res: Response
  try {
    res = await fetch('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ op, ...args }) })
  } catch {
    throw new Error('Could not reach the server.')
  }
  const data = await res.json().catch(() => null)
  if (res.status === 401) {
    window.location.assign('/studio/login')
    throw new Error('Please sign in again.')
  }
  if (!res.ok) throw new Error(data?.error || 'Something went wrong.')
  return data as T
}

export const listProjects = async (): Promise<Project[]> => (await rpc<ProjectRow[]>('projects.list')).map(rowToProject)
export const getProject = async (id: string): Promise<Project | null> => {
  const r = await rpc<ProjectRow | null>('projects.get', { id })
  return r ? rowToProject(r) : null
}
export const saveProject = async (p: Project): Promise<Project> => rowToProject(await rpc<ProjectRow>('projects.save', { id: p.id || undefined, row: projectToRow(p) }))
export const patchProject = (id: string, patch: Partial<{ published: boolean; featured: boolean }>) => rpc('projects.patch', { id, ...patch }).then(() => {})
export const deleteProject = (id: string) => rpc('projects.delete', { id }).then(() => {})

export const listPosts = async (): Promise<Post[]> => (await rpc<PostRow[]>('posts.list')).map(rowToPost)
export const getPost = async (id: string): Promise<Post | null> => {
  const r = await rpc<PostRow | null>('posts.get', { id })
  return r ? rowToPost(r) : null
}
export const savePost = async (p: Post): Promise<Post> => rowToPost(await rpc<PostRow>('posts.save', { id: p.id || undefined, row: postToRow(p) }))
export const deletePost = (id: string) => rpc('posts.delete', { id }).then(() => {})

export const listCategories = async (): Promise<Category[]> =>
  (await rpc<{ id: string; label: string; sort_order: number }[]>('categories.list')).map((x) => ({ id: x.id, label: x.label, sort: x.sort_order }))
export const upsertCategory = (c: Category) => rpc('categories.upsert', { id: c.id, label: c.label, sort_order: c.sort }).then(() => {})
export const deleteCategory = (id: string) => rpc('categories.delete', { id }).then(() => {})

export type Inquiry = {
  id: string; created_at: string; name: string; contact_method: 'whatsapp' | 'email'; contact_value: string
  project_type: string | null; platform: string | null; styles: string[]; features: string[]; budget: string | null; timeline: string | null
  existing_site: string | null; references_text: string | null; message: string; status: 'new' | 'contacted' | 'closed' | 'spam'
  notify_status: 'pending' | 'sent' | 'failed' | 'not_configured'
}
export const listInquiries = () => rpc<Inquiry[]>('inquiries.list')
export const setInquiryStatus = (id: string, status: Inquiry['status']) => rpc('inquiries.setStatus', { id, status }).then(() => {})
export const deleteInquiry = (id: string) => rpc('inquiries.delete', { id }).then(() => {})

export type Settings = { notification_email: string; whatsapp_number: string }
export const getSettings = async (): Promise<Settings> => {
  const s = await rpc<{ notification_email: string | null; whatsapp_number: string | null }>('settings.get')
  return { notification_email: s.notification_email ?? '', whatsapp_number: s.whatsapp_number ?? '' }
}
export const saveSettings = (s: Settings) => rpc('settings.save', { ...s }).then(() => {})
export const changePassword = (current: string, next: string) => rpc('account.changePassword', { current, next }).then(() => {})

/* ───────── media (Vercel Blob) ───────── */
const MAX_EDGE = 2200
const MAX_VIDEO = 50 * 1024 * 1024

/** Resizes and re-encodes raster images to WebP in the browser before upload (keeps pages fast). */
async function optimizeImage(file: File): Promise<{ blob: Blob; ext: string; type: string }> {
  if (file.type === 'image/gif') return { blob: file, ext: 'gif', type: file.type }
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, MAX_EDGE / Math.max(bmp.width, bmp.height))
  const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, w, h)
  const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, 'image/webp', 0.84))
  if (!blob) return { blob: file, ext: file.type === 'image/png' ? 'png' : 'jpg', type: file.type }
  return { blob, ext: 'webp', type: 'image/webp' }
}
const safeName = (n: string) => n.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'file'

/** Uploads an image or short video to Vercel Blob and returns its public URL. */
export async function uploadMedia(file: File, folder = 'projects'): Promise<string> {
  const isVideo = file.type.startsWith('video/')
  if (isVideo) {
    if (!['video/mp4', 'video/webm'].includes(file.type)) throw new Error('Use an MP4 or WebM video.')
    if (file.size > MAX_VIDEO) throw new Error('Videos must be under 50 MB. Compress it, or paste a link to a hosted video instead.')
  } else if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
    throw new Error('Upload a JPG, PNG, WebP or GIF image.')
  }
  const { blob, ext, type } = isVideo ? { blob: file as Blob, ext: file.type === 'video/webm' ? 'webm' : 'mp4', type: file.type } : await optimizeImage(file)
  const { upload } = await import('@vercel/blob/client')
  try {
    const r = await upload(`${folder}/${safeName(file.name)}.${ext}`, blob, { access: 'public', handleUploadUrl: '/api/upload', contentType: type })
    return r.url
  } catch (e) {
    throw new Error(e instanceof Error && /token|store|BLOB/i.test(e.message) ? 'Media storage is not connected yet (see README: Vercel Blob).' : e instanceof Error ? e.message : 'Upload failed.')
  }
}
