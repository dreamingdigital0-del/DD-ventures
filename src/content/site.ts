/**
 * Public copy that is not project data. DRAFT: written from what the studio has confirmed
 * (websites in WordPress or custom code, e-commerce, web apps, cinematic/interactive work).
 * No statistics, team details, locations, awards or client claims — add them only when they are real.
 */
export const NAV = [
  { to: '/work', label: 'Work' },
  { to: '/services', label: 'Services' },
  { to: '/journal', label: 'Journal' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
] as const

export const HERO = {
  headline: 'Digital experiences. Built with intention.',
  statement:
    'We design and build websites, online stores and web applications that feel considered, load fast and are made to be remembered.',
}

export type Service = { id: string; name: string; line: string; body: string; deliverables: string[] }

export const SERVICES: Service[] = [
  {
    id: 'websites',
    name: 'Websites',
    line: 'Sites that hold attention and earn trust.',
    body: 'Business, brand and portfolio websites, designed around what you need people to do. Built in WordPress when you want to manage content yourself, or in custom code when the experience demands it.',
    deliverables: ['Design direction', 'Responsive build', 'WordPress or custom code', 'SEO foundations'],
  },
  {
    id: 'experiences',
    name: 'Cinematic & interactive experiences',
    line: 'Motion, depth and atmosphere, used with restraint.',
    body: 'Entry sequences, scroll storytelling and WebGL effects that make a site feel like a place. Every effect is tuned for performance and respects reduced-motion settings.',
    deliverables: ['Intro sequences', 'Scroll and page motion', 'WebGL effects', 'Performance tuning'],
  },
  {
    id: 'ecommerce',
    name: 'Online stores',
    line: 'Storefronts that make buying simple.',
    body: 'Product catalogues, checkout and order flows, with the design care of a boutique and the practicality an operating business needs.',
    deliverables: ['Store design', 'Catalogue and checkout', 'Payments and orders', 'Admin handover'],
  },
  {
    id: 'apps',
    name: 'Web applications & portals',
    line: 'Tools your team and customers return to.',
    body: 'Dashboards, member areas, booking and login flows, and internal tools, built on a modern stack with authentication and data handled properly.',
    deliverables: ['Interface design', 'Authentication', 'Database and API', 'Dashboards'],
  },
  {
    id: 'wordpress',
    name: 'WordPress themes & plugins',
    line: 'Custom WordPress, without the template look.',
    body: 'Bespoke themes and purpose-built plugins for sites that need to be edited by non-developers but should never look like a template.',
    deliverables: ['Custom themes', 'Custom plugins', 'Editor-friendly content', 'Migration and handover'],
  },
]

export const PRINCIPLES = [
  { title: 'Clarity before ornament', body: 'We decide what a screen is for before we decide how it looks. Decoration that does not serve the idea is removed.' },
  { title: 'Engineering as craft', body: 'Performance, accessibility and maintainability are design decisions. We build with care for what is unseen.' },
  { title: 'Direct collaboration', body: 'You work with the people doing the work, with plain-spoken advice and honest timelines.' },
]

export const PROCESS = [
  { title: 'Discover', body: 'We learn what you are building, who it is for and what success looks like.' },
  { title: 'Define', body: 'A clear scope, a recommended approach (WordPress or custom) and a timeline.' },
  { title: 'Design', body: 'Direction first, then detail, reviewed with you along the way.' },
  { title: 'Build', body: 'Engineered, tested on real devices and shared with you as it takes shape.' },
  { title: 'Launch', body: 'A careful launch, then support as the site meets real visitors.' },
]

export const VALUES = [
  { title: 'Intention over volume', body: 'We would rather make one thing exceptional than ten things adequate.' },
  { title: 'Honest by default', body: 'Clear scopes, realistic timelines and straight answers, including when the right answer is to build less.' },
  { title: 'Built to last', body: 'Clean code and sensible structure, so a site stays easy to run and to extend.' },
  { title: 'Restraint as a skill', body: 'Luxury is mostly what you leave out. We edit until what remains feels inevitable.' },
]

export const ABOUT = {
  statement: 'We build digital things with the patience of craftspeople and the precision of engineers.',
  paragraphs: [
    'Digital Dynasty Ventures is a digital studio. We design and build websites, online stores, web applications and cinematic digital experiences, in WordPress or custom code, depending on what each project needs.',
    'Strategy, design and engineering sit at the same table, so ideas are not lost in handoff and the people making decisions are the people doing the work.',
  ],
}

export const PROJECT_TYPES = ['Business or brand website', 'Online store', 'Web application or portal', 'Cinematic or interactive experience', 'WordPress theme or plugin', 'Redesign of an existing site', 'Not sure yet']
export const STYLES = ['Cinematic', 'Futuristic', 'Minimal', 'Luxury', 'Corporate', 'Editorial', 'Playful', 'Bold & experimental']
export const FEATURES = ['Content management', 'Online payments', 'User accounts / login', 'Booking or forms', 'Multiple languages', 'Animations & 3D', 'AI or automation', 'Integrations']
export const BUDGETS = ['Under $1,000', '$1,000 – $3,000', '$3,000 – $10,000', '$10,000+', 'Not sure yet']
export const TIMELINES = ['As soon as possible', 'Within 1–2 months', 'Within 3–6 months', 'Flexible']
