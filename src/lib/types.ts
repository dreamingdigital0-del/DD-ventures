export type ProjectStatus = 'draft' | 'ongoing' | 'completed' | 'archived'
export type MediaKind = 'desktop' | 'mobile' | 'detail'
export type Media = { src: string; kind: MediaKind; caption?: string }
export type Category = { id: string; label: string; sort: number }

export type Project = {
  id: string
  slug: string
  title: string
  client?: string
  category: string
  status: ProjectStatus
  year?: string
  summary: string
  overview?: string
  challenge?: string
  objectives: string[]
  services: string[]
  technologies: string[]
  liveUrl?: string
  cover?: string
  gallery: Media[]
  video?: string
  featured: boolean
  published: boolean
  seoTitle?: string
  seoDescription?: string
  ogImage?: string
  sort: number
  updatedAt?: string
  /** True only for development sample entries — never real work. */
  demo?: boolean
}

/** Row shape of public.projects (snake_case) */
export type ProjectRow = {
  id: string
  slug: string
  title: string
  client: string | null
  category: string
  status: ProjectStatus
  year: string | null
  summary: string
  overview: string | null
  challenge: string | null
  objectives: string[] | null
  services: string[] | null
  technologies: string[] | null
  live_url: string | null
  cover_url: string | null
  gallery: Media[] | null
  video_url: string | null
  featured: boolean
  published: boolean
  seo_title: string | null
  seo_description: string | null
  og_image_url: string | null
  sort_order: number
  updated_at: string | null
}

export const rowToProject = (r: ProjectRow): Project => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  client: r.client ?? undefined,
  category: r.category,
  status: r.status,
  year: r.year ?? undefined,
  summary: r.summary,
  overview: r.overview ?? undefined,
  challenge: r.challenge ?? undefined,
  objectives: r.objectives ?? [],
  services: r.services ?? [],
  technologies: r.technologies ?? [],
  liveUrl: r.live_url ?? undefined,
  cover: r.cover_url ?? undefined,
  gallery: Array.isArray(r.gallery) ? r.gallery : [],
  video: r.video_url ?? undefined,
  featured: r.featured,
  published: r.published,
  seoTitle: r.seo_title ?? undefined,
  seoDescription: r.seo_description ?? undefined,
  ogImage: r.og_image_url ?? undefined,
  sort: r.sort_order,
  updatedAt: r.updated_at ?? undefined,
})

export const projectToRow = (p: Project): Omit<ProjectRow, 'id' | 'updated_at'> => ({
  slug: p.slug,
  title: p.title,
  client: p.client || null,
  category: p.category,
  status: p.status,
  year: p.year || null,
  summary: p.summary,
  overview: p.overview || null,
  challenge: p.challenge || null,
  objectives: p.objectives,
  services: p.services,
  technologies: p.technologies,
  live_url: p.liveUrl || null,
  cover_url: p.cover || null,
  gallery: p.gallery,
  video_url: p.video || null,
  featured: p.featured,
  published: p.published,
  seo_title: p.seoTitle || null,
  seo_description: p.seoDescription || null,
  og_image_url: p.ogImage || null,
  sort_order: p.sort,
})

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'websites', label: 'Websites', sort: 10 },
  { id: 'ecommerce', label: 'E-commerce', sort: 20 },
  { id: 'saas', label: 'Web apps & SaaS', sort: 30 },
  { id: 'corporate', label: 'Corporate', sort: 40 },
  { id: 'branding', label: 'Branding', sort: 50 },
  { id: 'automation', label: 'Automation', sort: 60 },
]

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)

export const emptyProject = (): Project => ({
  id: '',
  slug: '',
  title: '',
  category: 'websites',
  status: 'draft',
  summary: '',
  objectives: [],
  services: [],
  technologies: [],
  gallery: [],
  featured: false,
  published: false,
  sort: 100,
})

/* ───────── Journal ───────── */
export type Post = {
  id: string
  slug: string
  title: string
  excerpt: string
  content: string
  cover?: string
  tags: string[]
  status: 'draft' | 'published'
  publishedAt?: string
  seoTitle?: string
  seoDescription?: string
  ogImage?: string
  updatedAt?: string
  demo?: boolean
}

export type PostRow = {
  id: string
  slug: string
  title: string
  excerpt: string
  content?: string
  cover_url: string | null
  tags: string[] | null
  status: 'draft' | 'published'
  published_at: string | null
  seo_title: string | null
  seo_description: string | null
  og_image_url: string | null
  updated_at: string | null
}

export const rowToPost = (r: PostRow): Post => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  excerpt: r.excerpt ?? '',
  content: r.content ?? '',
  cover: r.cover_url ?? undefined,
  tags: r.tags ?? [],
  status: r.status,
  publishedAt: r.published_at ?? undefined,
  seoTitle: r.seo_title ?? undefined,
  seoDescription: r.seo_description ?? undefined,
  ogImage: r.og_image_url ?? undefined,
  updatedAt: r.updated_at ?? undefined,
})

export const postToRow = (p: Post) => ({
  slug: p.slug,
  title: p.title,
  excerpt: p.excerpt,
  content: p.content,
  cover_url: p.cover || null,
  tags: p.tags,
  status: p.status,
  published_at: p.publishedAt || null,
  seo_title: p.seoTitle || null,
  seo_description: p.seoDescription || null,
  og_image_url: p.ogImage || null,
})

export const emptyPost = (): Post => ({ id: '', slug: '', title: '', excerpt: '', content: '', tags: [], status: 'draft' })

export const readingMinutes = (text: string) => Math.max(1, Math.round(text.trim().split(/\s+/).filter(Boolean).length / 220))
