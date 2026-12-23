import { Suspense } from 'react'
import { ArrowUpRight, Download } from 'lucide-react'

import { SquiggleUnderline } from '@/components/dial/marks'
import { PersonFace } from '@/components/dial/person-chip'
import { ScrollRuler } from '@/components/dial/scroll-ruler'
import { FaqSection } from '@/components/dial/faq-section'
import { PageHeader } from '@/components/dial/page-header'
import { PublicationsSectionWithUrl } from '@/components/dial/publications1'
import { publicationFaqs } from '@/lib/dial/data/faqs'
import { label } from '@/lib/dial/typography'
import { getDial } from '@/lib/dial/data/get'

// Scholar profiles the NSU publications page links to, in its order
// (nsu-hci-current-website/publications.md - "Google Scholar").
// Team Member slugs.
const SCHOLAR_ORDER = [
  'nova-ahmed',
  'tamanna-motahar',
  'rahat-jahangir-rony',
  'anik-saha',
  'anik-sinha',
  'ifti-azad-abeer',
]

// Rendered per request, not cached like the other DIAL pages: the list's
// filters are read from the query string, and a cached page would paint the
// unfiltered list (or nothing, under the Suspense boundary) before hydration.
// The records it reads are still cached (src/lib/dial/data/get.ts).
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
        description="Peer-reviewed papers, extended abstracts, and preprints from DIAL, with links to each paper and its citation."
        facts={[
          { value: String(publicationCount), label: 'Publications' },
          ...(years.length > 0 ? [{ value: `${firstYear}–${lastYear}`, label: 'Years' }] : []),
        ]}
      >
        {/* The Lab's own people, as people: a face (or their printed initial)
            and a name per profile, each leaving the site for Scholar. A run of
            comma-separated underlined names read as one more line of the lede;
            as chips they read as a set of doors, and the outward arrow says
            where each one goes. */}
        {scholarLinks.length > 0 && (
          <div className="mt-8">
            <p className={label}>On Google Scholar</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {scholarLinks.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group ease-snappy hover:text-brand inline-flex items-center gap-1.5 rounded-full bg-secondary py-0.5 pr-2.5 pl-0.5 text-sm text-secondary-foreground transition-[color,scale] duration-150 active:scale-[0.97]"
                  >
                    <PersonFace name={link.name} seed={link.slug} photo={link.photo} size="sm" />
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
        )}
        {/* For the reader about to cite several papers: the whole list in the
            file their reference manager takes. A download, so it gets the
            download mark rather than the outbound arrow. */}
        <a
          href="/publications.bib"
          download
          className="group mt-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <Download
            aria-hidden
            className="ease-snappy size-3.5 transition-transform duration-200 group-hover:translate-y-px"
          />
          <span className="relative">
            Download all {publicationCount} as BibTeX
            <SquiggleUnderline />
          </span>
        </a>
      </PageHeader>
      <FaqSection items={publicationFaqs} title="Working with this list" className="pt-0 md:pt-0" />

      <ScrollRuler />

      <Suspense
        fallback={
          <div className="container py-16 text-sm text-muted-foreground" role="status">
            Loading publications…
          </div>
        }
      >
        <PublicationsSectionWithUrl
          yearGroups={yearGroups}
          highlightAuthors={highlightAuthors()}
          heading={null}
        />
      </Suspense>
    </>
  )
}
