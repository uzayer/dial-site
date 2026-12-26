import { Suspense } from 'react'
import { ArrowUpRight } from 'lucide-react'

import { PageHeader } from '@/components/dial/page-header'
import { PersonFace } from '@/components/dial/person-chip'
import { PublicationsWorkspaceWithUrl } from '@/components/dial/publications-workspace'
import { ScrollRuler } from '@/components/dial/scroll-ruler'
import { label } from '@/lib/dial/typography'
import { cn } from '@/lib/utils'
import { getDial } from '@/lib/dial/data/get'

// Scholar profiles the NSU publications page links to, in its order
// (nsu-hci-current-website/publications.md - "Google Scholar").
const SCHOLAR_ORDER = [
  'nova-ahmed',
  'tamanna-motahar',
  'rahat-jahangir-rony',
  'anik-saha',
  'anik-sinha',
  'ifti-azad-abeer',
]

// Rendered per request so filtered URLs (?q=&year=&venue=&open=1&collab=1)
// paint filtered on first load. The underlying corpus load is still cached.
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Publications',
  description: 'Publications from the Design Inclusion and Access Lab at North South University.',
}

export default async function PublicationsPage() {
  const { publicTeam, publicationsByYear, highlightAuthors, creditedName, toPublicationYears } =
    await getDial()
  const visibleTeam = publicTeam()
  const yearGroups = toPublicationYears(publicationsByYear())
  const years = yearGroups.map((g) => Number(g.year)).filter(Number.isFinite)
  const firstYear = Math.min(...years)
  const lastYear = Math.max(...years)
  const publicationCount = yearGroups.reduce((n, g) => n + g.publications.length, 0)
  const scholarLinks = SCHOLAR_ORDER.flatMap((slug) => {
    const member = visibleTeam.find((m) => m.slug === slug)
    const url = member?.socials?.find((s) => s.platform === 'google-scholar')?.url
    return member && url
      ? [{ name: creditedName(member), slug: member.slug, photo: member.photo, url }]
      : []
  })

  return (
    <>
      <PageHeader
        art="strata"
        title="Publications"
        facts={[
          { value: String(publicationCount), label: 'Publications' },
          ...(years.length > 0 ? [{ value: `${firstYear}–${lastYear}`, label: 'Years' }] : []),
        ]}
      />

      {scholarLinks.length > 0 && (
        <div className="container">
          <div className="flex flex-col gap-3 border-b border-border pb-6 md:flex-row md:items-center md:gap-6">
            <p className={cn(label, 'shrink-0')}>On Google Scholar</p>
            <ul className="flex flex-wrap gap-2">
              {scholarLinks.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group ease-snappy hover:text-brand inline-flex items-center gap-1.5 rounded-full bg-secondary py-0.5 pr-2.5 pl-0.5 text-sm text-secondary-foreground transition-[color,scale] duration-150 active:scale-[0.97]"
                  >
                    <PersonFace
                      name={link.name}
                      seed={link.slug}
                      photo={link.photo}
                      size="sm"
                      lift
                    />
                    {link.name}
                    <span className="sr-only"> (opens in a new tab)</span>
                    <ArrowUpRight
                      aria-hidden
                      className="ease-snappy size-3.5 text-muted-foreground transition-transform duration-200 group-hover:translate-x-px group-hover:-translate-y-px group-hover:text-current"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <ScrollRuler />

      <Suspense
        fallback={
          <div className="container py-16 text-sm text-muted-foreground" role="status">
            Loading publications…
          </div>
        }
      >
        <PublicationsWorkspaceWithUrl
          yearGroups={yearGroups}
          highlightAuthors={highlightAuthors()}
        />
      </Suspense>
    </>
  )
}
