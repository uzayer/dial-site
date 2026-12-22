import type { MetadataRoute } from 'next'

import { serverUrl } from '@/config/server'
import { getDial } from '@/lib/dial/data/get'

// Cached like the pages: until a record changes, with the hour as a backstop
// (see ./layout.tsx).
export const revalidate = 3600

/** The pages that aren't records. A new page is added here by hand. */
const PAGES = [
  '',
  '/research',
  '/projects',
  '/publications',
  '/awards',
  '/people',
  '/about',
  '/news',
  '/join-us',
  '/contact',
  '/design-system',
]

/** Every page of the site, for search engines. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { researchThemes, projects, publicationsByYear, publicTeam, newsEntries } = await getDial()
  return [
    ...PAGES,
    ...researchThemes.map((theme) => `/research/${theme.slug}`),
    ...projects.map((project) => `/projects/${project.slug}`),
    ...publicationsByYear().map((pub) => `/publications/${pub.id}`),
    ...publicTeam().map((member) => `/people/${member.slug}`),
    ...newsEntries().map((entry) => `/news/${entry.slug}`),
  ].map((path) => ({ url: `${serverUrl}${path}` }))
}
