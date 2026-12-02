import type { Project } from './types'

/** Generated cover so no third-party image host is needed. */
const plate = (hue: number, label: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900"><defs><radialGradient id="g" cx=".7" cy=".25" r=".9"><stop offset="0" stop-color="hsl(${hue} 22% 26%)"/><stop offset="1" stop-color="#0d0f0e"/></radialGradient></defs><rect width="1200" height="900" fill="url(#g)"/><rect x="150" y="150" width="900" height="600" rx="10" fill="none" stroke="#f6f7f4" stroke-opacity=".16"/><rect x="150" y="150" width="900" height="56" fill="#f6f7f4" fill-opacity=".05"/><circle cx="182" cy="178" r="7" fill="#b9a16b"/><text x="600" y="470" text-anchor="middle" font-family="Georgia,serif" font-size="64" fill="#f6f7f4" fill-opacity=".85">${label}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const base = {
  objectives: [],
  services: [],
  technologies: [],
  gallery: [],
  published: true,
  demo: true,
}

/** Development-only sample entries. They appear only when VITE_DEMO_CONTENT is true (default in `npm run dev`). */
export const DEMO_PROJECTS: Project[] = [
  { ...base, id: 'demo-1', slug: 'sample-storefront', title: 'Sample storefront', category: 'ecommerce', status: 'completed', summary: 'Placeholder entry for layout preview. Add real work from the studio admin.', cover: plate(40, 'Sample storefront'), featured: true, sort: 1 },
  { ...base, id: 'demo-2', slug: 'sample-web-app', title: 'Sample web app', category: 'saas', status: 'ongoing', summary: 'Placeholder entry for layout preview. Add real work from the studio admin.', cover: plate(160, 'Sample web app'), featured: true, sort: 2 },
  { ...base, id: 'demo-3', slug: 'sample-brand-site', title: 'Sample brand site', category: 'websites', status: 'completed', summary: 'Placeholder entry for layout preview. Add real work from the studio admin.', cover: plate(30, 'Sample brand site'), featured: true, sort: 3 },
  { ...base, id: 'demo-4', slug: 'sample-corporate', title: 'Sample corporate site', category: 'corporate', status: 'completed', summary: 'Placeholder entry for layout preview. Add real work from the studio admin.', cover: plate(200, 'Sample corporate'), featured: false, sort: 4 },
]

export const showDemo = () => {
  const flag = import.meta.env.VITE_DEMO_CONTENT as string | undefined
  if (flag === 'true') return true
  if (flag === 'false') return false
  return import.meta.env.DEV
}
