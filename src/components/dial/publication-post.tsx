import { Fragment } from 'react'
import Link from 'next/link'
import { ChevronRight, FileText, LockOpen } from 'lucide-react'

import { ClosingNote } from '@/components/dial/closing-note'
import { InkBand, SectionHeader, TextLink, sectionSpacing } from '@/components/dial/editorial'
import { PersonFace } from '@/components/dial/person-chip'
import { CropMarks, RosetteMark, SquiggleUnderline } from '@/components/dial/marks'
import { CitationPanel } from '@/components/dial/publication-cite'
import type { Citations } from '@/lib/dial/cite'
import { FlatPublicationList, type PublicationYear } from '@/components/dial/publications1'
import { RisoArt } from '@/components/dial/riso'
import { ThemeGlyph, themeArt, themeInkVar } from '@/components/dial/theme-marks'
import { enterStep } from '@/lib/dial/motion'
import { label, pageTitle } from '@/lib/dial/typography'
import { cn } from '@/lib/utils'

// ---------------------------------------------------------------------------
// Local types (no Payload CMS dependency)
// ---------------------------------------------------------------------------

export type PublicationAuthor = {
  id: string
  /** As the byline prints it, without a title. */
  name: string
  /** With any title, for the Lab's own list of its authors. */
  creditedName?: string
  /** `/people/<slug>` when the author is a Team Member the site shows. */
  href?: string | null
  /** Their standing in the Lab; absent for co-authors from outside it. */
  role?: string | null
  photo?: string | null
}

export type PublicationPostData = {
  title: string
  year: number
  /** "Conference Paper", "Journal Article", … */
  typeLabel: string | null
  /** Printed only when the paper is not simply published - in press, a preprint. */
  statusLabel: string | null
  authors: PublicationAuthor[]
  venue: {
    name: string
    shortName?: string | null
    url?: string | null
  } | null
  abstract?: string | null
  /** Generated from the record: ACM, APA, BibTeX. */
  citations: Citations
  doi?: string | null
  externalUrl?: string | null
  pdfLink?: string | null
  isOpenAccess: boolean
  themes: { id: string; slug: string; title: string; href: string }[]
  projects: { id: string; slug: string; title: string; href: string }[]
  awards: { id: string; title: string; year: number; organization?: string | null }[]
  /** Other papers under the same Theme or from the same Venue. */
  related: PublicationYear[]
}

// ---------------------------------------------------------------------------
// Inline helpers
// ---------------------------------------------------------------------------

/**
 * Where an award came from. The granting body is often recorded with the year
 * already in it ("ACM CHI 2019"), so the year is only added when saying it
 * twice would be the alternative.
 */
function awardOrigin(award: PublicationPostData['awards'][number]): string {
  const year = String(award.year)
  if (!award.organization) return year
  return award.organization.includes(year) ? award.organization : `${award.organization} · ${year}`
}

const linkUnderline = 'ink-link'

/**
 * The byline, as a paper prints it, with DIAL team faces inline beside their
 * names so authorship is stated once rather than repeated in a separate list.
 */
function Byline({ authors }: { authors: PublicationAuthor[] }) {
  return (
    <p className="flex max-w-4xl flex-wrap items-center gap-x-1.5 gap-y-2 text-lg leading-relaxed text-pretty text-muted-foreground">
      {authors.map((author, i) => (
        <Fragment key={author.id}>
          {i > 0 && <span aria-hidden>,</span>}
          {author.href ? (
            <Link
              href={author.href}
              className="group inline-flex items-center gap-1.5 text-foreground"
            >
              <PersonFace
                name={author.creditedName ?? author.name}
                seed={author.id}
                photo={author.photo}
                size="xs"
                lift
              />
              <span className="relative">
                {author.name}
                <SquiggleUnderline />
              </span>
            </Link>
          ) : (
            author.name
          )}
        </Fragment>
      ))}
    </p>
  )
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

/**
 * One paper's own page - the Margin Dossier: provenance stated once in the
 * opening line, the abstract in the reading column, and the sticky right margin
 * holding only unique actions (paper link, DOI, citation widget, connected
 * project and themes).
 */
export function PublicationPost({ pub }: { pub: PublicationPostData }) {
  const primaryTheme = pub.themes[0]?.slug ?? ''
  const ink = themeInkVar(primaryTheme)
  const paperUrl = pub.pdfLink ?? pub.externalUrl ?? (pub.doi ? `https://doi.org/${pub.doi}` : null)

  return (
    <article>
      {/* Breadcrumb */}
      <div className="border-b border-border">
        <nav
          aria-label="Breadcrumb"
          className="container flex items-center gap-1.5 py-3 text-sm text-muted-foreground"
        >
          <Link href="/publications" className="ink-link-quiet">
            Publications
          </Link>
          <ChevronRight aria-hidden className="size-3.5 shrink-0" />
          <span aria-current="page" className="min-w-0 truncate text-foreground">
            {pub.title}
          </span>
        </nav>
      </div>

      <header
        style={{ '--header-ink': ink } as React.CSSProperties}
        className="relative isolate container pt-14 pb-12 md:pt-20 md:pb-16"
      >
        <CropMarks className="ink-mark-soft top-8 md:top-10" />
        <RisoArt
          variant={themeArt(primaryTheme)}
          className="pointer-events-none absolute top-14 right-0 -z-10 size-40 opacity-70 max-xl:hidden xl:size-48"
        />

        {/* Single provenance line: venue, year, type, status, access — printed once. */}
        <p
          className="enter flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground"
          style={enterStep(0)}
        >
          {pub.venue ? (
            <span className="font-medium text-foreground">
              {pub.venue.url ? (
                <a
                  href={pub.venue.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkUnderline}
                >
                  {pub.venue.name}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                pub.venue.name
              )}{' '}
              <span className="tabular-nums">{pub.year}</span>
            </span>
          ) : (
            <span className="font-mono text-xs text-foreground tabular-nums">{pub.year}</span>
          )}
          {pub.typeLabel && (
            <>
              <span aria-hidden className="text-ink/50">
                /
              </span>
              <span>{pub.typeLabel}</span>
            </>
          )}
          {pub.statusLabel && <span className="text-ink">{pub.statusLabel}</span>}
          {pub.isOpenAccess && (
            <span className="text-brand inline-flex items-center gap-1.5">
              <LockOpen className="size-3.5" aria-hidden />
              Open access
            </span>
          )}
        </p>

        <div className="enter relative mt-4 w-fit max-w-4xl" style={enterStep(1)}>
          <h1 className={cn(pageTitle, 'text-3xl leading-tight md:text-5xl')}>{pub.title}</h1>
        </div>

        <div className="enter mt-6" style={enterStep(2)}>
          <Byline authors={pub.authors} />
        </div>

        {/* Reading column + sticky action margin. */}
        <div className="relative mt-10 grid grid-cols-1 gap-12 pt-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
          <span
            aria-hidden
            className="ink-rule enter-rule absolute inset-x-0 top-0 h-px"
            style={enterStep(3)}
          />

          <div className="enter max-w-prose" style={enterStep(4)}>
            {pub.abstract ? (
              <p className="text-lg leading-relaxed text-pretty text-muted-foreground">
                {pub.abstract}
              </p>
            ) : (
              <p className="text-muted-foreground">No abstract is recorded for this paper.</p>
            )}
          </div>

          <aside
            className="enter flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start"
            style={enterStep(5)}
          >
            {(paperUrl || pub.doi) && (
              <div className="flex flex-col gap-3">
                {paperUrl && (
                  <TextLink external href={paperUrl} className="text-base">
                    <span className="inline-flex items-center gap-2">
                      <FileText className="size-4" aria-hidden />
                      Read the paper
                    </span>
                  </TextLink>
                )}
                {pub.doi && (
                  <a
                    href={`https://doi.org/${pub.doi}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      'font-mono text-xs break-all text-muted-foreground',
                      linkUnderline,
                    )}
                  >
                    doi:{pub.doi}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </div>
            )}

            <div className={cn((paperUrl || pub.doi) && 'border-t border-border pt-5')}>
              <CitationPanel citations={pub.citations} compact />
            </div>

            {(pub.projects.length > 0 || pub.themes.length > 0) && (
              <div className="flex flex-col gap-2.5 border-t border-border pt-5 text-sm">
                {pub.projects.map((project) => (
                  <Link
                    key={project.id}
                    href={project.href}
                    className={cn('w-fit font-medium', linkUnderline)}
                  >
                    {project.title}
                  </Link>
                ))}
                {pub.themes.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {pub.themes.map((theme) => (
                      <Link
                        key={theme.id}
                        href={theme.href}
                        style={{ '--chip-ink': themeInkVar(theme.slug) } as React.CSSProperties}
                        className="riso-chip group inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground"
                      >
                        <span className="mark-lift shrink-0">
                          <ThemeGlyph slug={theme.slug} className="size-3.5" />
                        </span>
                        <span className="chip-label">{theme.title}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </aside>
        </div>
      </header>

      {/* The page's one loud moment, and only when the paper earned one. */}
      {pub.awards.length > 0 && (
        <InkBand ink={ink}>
          <p className={cn(label, 'mb-6 flex items-center gap-2')}>
            <RosetteMark className="ink-mark size-4" />
            Recognition
          </p>
          <ul className="flex max-w-4xl flex-col gap-8">
            {pub.awards.map((award) => (
              <li key={award.id}>
                <p className="font-display text-3xl leading-tight text-pretty md:text-5xl">
                  {award.title}
                </p>
                <p className="mt-3 text-muted-foreground">{awardOrigin(award)}</p>
              </li>
            ))}
          </ul>
        </InkBand>
      )}

      {pub.related.length > 0 && (
        <section className={cn('container', sectionSpacing)}>
          <SectionHeader title="Read next" className="mb-6" />
          <FlatPublicationList yearGroups={pub.related} showYear />
        </section>
      )}

      <ClosingNote
        heading="All of DIAL's papers, in one list."
        links={[
          { text: 'Browse publications', href: '/publications' },
          { text: 'Research themes', href: '/research' },
        ]}
      />
    </article>
  )
}
