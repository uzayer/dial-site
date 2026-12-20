import Link from 'next/link'

import { ClosingNote } from '@/components/dial/closing-note'
import {
  InkBand,
  NumberedSteps,
  PullQuote,
  SectionHeader,
  sectionSpacing,
} from '@/components/dial/editorial'
import { FieldNote } from '@/components/dial/field-note'
import { PageHeader } from '@/components/dial/page-header'
import { Snapshot, SnapshotStrip } from '@/components/dial/snapshot'
import { ScrollRuler } from '@/components/dial/scroll-ruler'
import { VenueLedger } from '@/components/dial/venue-ledger'
import { displaySectionTitle, label } from '@/lib/dial/typography'
import { cn } from '@/lib/utils'
import { getDial } from '@/lib/dial/data/get'

export const metadata = {
  title: 'About',
  description:
    'DIAL is a research lab at North South University, Dhaka, focused on inclusivity and access for marginalised communities through participatory design and fieldwork.',
}

/** "DIAL - the Design Inclusion and Access Lab… - was established": the name stands out. */
function LeadParagraph({ text }: { text: string }) {
  const name = text.match(/^.+?(?: - |—).+?(?: - |—)/)?.[0] ?? ''
  return (
    <p>
      <span className="text-foreground">{name}</span>
      {text.slice(name.length)}
    </p>
  )
}

/** One photograph for each year the lab story tells. */
const STORY_PHOTOS: Record<string, string> = {
  2017: 'google-gender-technology-research-2017',
  2019: 'hcixb-chi-2019',
  2020: 'saraswati-puja-planning-2020',
  2024: 'sigchi-winter-school-2024-colombo',
}

export default async function AboutPage() {
  const {
    labInfo,
    labStats,
    topVenueEntries,
    snapshots,
    grants,
    grantFunderName,
    grantStartYear,
    grantEndYear,
    projectsForGrant,
    collaboratingOrganizations,
  } = await getDial()
  const stats_ = labStats()

  // LabInfo's About text, by position: each Heading 2 is one of this page's sections.
  const [whatWeDo, values, method, story] = labInfo.about

  // Each funder once, with what it funded, the newest first; the university's
  // own grants go last.
  const byFunder = Map.groupBy(
    [...grants].sort((a, b) => (grantStartYear(b) ?? 0) - (grantStartYear(a) ?? 0)),
    grantFunderName,
  )
  const isHome = (name: string) => name === labInfo.institution
  const funders = [...byFunder]
    .map(([name, funded]) => ({ name, funded }))
    .sort((a, b) => Number(isHome(a.name)) - Number(isHome(b.name)))
  const collaborators = collaboratingOrganizations().filter(
    (org) => !byFunder.has(org.name) && !isHome(org.name),
  )

  const facts = [
    ...(labInfo.foundedYear ? [{ value: String(labInfo.foundedYear), label: 'Founded' }] : []),
    { value: String(stats_.researchersMentored), label: 'Researchers mentored' },
    { value: String(stats_.publications), label: 'Publications' },
  ]

  return (
    <>
      <ScrollRuler />
      <PageHeader
        eyebrow="North South University · Dhaka"
        art="orbit"
        title="HCI research from the margins, built with the people it serves."
        description="DIAL studies access, inclusion, safety, wellbeing, and development in real-world Bangladeshi contexts where constraints shape the work."
        facts={facts}
      />

      {/* The venues, at the size their names carry in the field. Out of the
          header rather than under its figures: the header's margin belongs to
          the composition, and a ledger this wide would run into it. */}
      <section className={cn('container', sectionSpacing, 'pt-0 md:pt-0')}>
        <VenueLedger venues={topVenueEntries()} label="Where the work is published" />
        <SnapshotStrip
          photos={snapshots(
            'mobilehci-2018',
            'cscw-asia-winter-school-2019',
            'comsnets-asset-2018',
          )}
          className="mt-10"
        />
      </section>

      {whatWeDo && (
        <section className={cn('container', sectionSpacing)}>
          <div
            data-reveal
            className="relative grid gap-10 pt-6 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-24"
          >
            <span aria-hidden className="reveal-rule absolute inset-x-0 top-0 h-px bg-border" />
            <div className="reveal-item lg:sticky lg:top-28 lg:self-start">
              <p className={cn(label, 'mb-3')}>What we do</p>
              <h2 className={cn(displaySectionTitle, 'text-balance')}>{whatWeDo.title}</h2>
            </div>

            <div className="reveal-item max-w-prose space-y-5 leading-relaxed text-pretty text-muted-foreground md:text-lg">
              {whatWeDo.paragraphs.map((paragraph, i) =>
                i === 0 ? (
                  <LeadParagraph key={paragraph} text={paragraph} />
                ) : (
                  <p key={paragraph}>{paragraph}</p>
                ),
              )}
            </div>
          </div>
        </section>
      )}

      {/* The page's one full-bleed section; see InkBand - at most one. */}
      <InkBand>
        <PullQuote>We design with communities, not around them.</PullQuote>
      </InkBand>

      {values && (
        <section className={cn('container', sectionSpacing)}>
          <SectionHeader label="Values" title={values.title} className="mb-2" />
          {/* A ledger, not a grid of four look-alike blocks: number, statement,
            reasoning, each in its own column, so the four statements can be
            read straight down before any of the sentences are. */}
          <ol className="divide-y divide-border border-b border-border">
            {values.items.map((value, i) => (
              <li
                key={value.title}
                className="grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-2 py-6 md:grid-cols-[3rem_minmax(0,20rem)_1fr] md:items-baseline md:gap-x-10"
              >
                <span className="text-ink font-mono text-xs tabular-nums">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="font-display text-2xl leading-snug text-balance">{value.title}</h3>
                <p className="col-start-2 text-pretty text-muted-foreground md:col-start-auto">
                  {value.body}
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {method && (
        <section className={cn('container', sectionSpacing)}>
          <SectionHeader label="Method" title={method.title} className="mb-10" />
          {/* The method described above has a lineage, and saying so is not a
            digression: "we design with the people who will use it" reads as a
            slogan until it is placed in a tradition that has been argued over
            for fifty years. So the note sits in the margin beside the steps it
            annotates, the way a reader pencils one in - not as a stray block
            after them. On a phone there is no margin, and it follows. */}
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-12">
            <NumberedSteps steps={method.items} />
            <FieldNote source="UTOPIA project, 1981–1986" className="lg:mt-5">
              Designing with the people who will use the thing began with Scandinavian trade unions.
              Typographers worked alongside researchers on the systems that were about to change
              their trade - not as subjects, as co-designers.
            </FieldNote>
          </div>
        </section>
      )}

      {story && (
        <section className={cn('container', sectionSpacing)}>
          <SectionHeader label="Lab story" title={story.title} className="mb-2" />
          <ol className="divide-y divide-border border-b border-border">
            {story.items.map((milestone) => {
              // "2017 · HCI research begins"
              const [year, ...title] = milestone.title.split(' · ')
              const [photo] = snapshots(STORY_PHOTOS[year] ?? '')
              return (
                <li
                  key={milestone.title}
                  className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-8 lg:grid-cols-[8rem_minmax(0,1fr)_20rem]"
                >
                  <span className="font-display text-3xl tabular-nums">
                    {title.length > 0 && year}
                  </span>
                  <div className="max-w-prose">
                    <h3 className="font-medium">{title.join(' · ') || year}</h3>
                    <p className="mt-1 text-pretty text-muted-foreground">{milestone.body}</p>
                  </div>
                  {photo && (
                    <Snapshot
                      photo={photo}
                      sizes="18.5rem"
                      className="mt-4 w-full max-w-80 sm:col-start-2 sm:mt-0 lg:col-start-3"
                    />
                  )}
                </li>
              )
            })}
          </ol>
        </section>
      )}

      <section id="collaborators" className={cn('container scroll-mt-16', sectionSpacing)}>
        <SectionHeader
          label="Funders and collaborators"
          title="Who the work is done with"
          link={{ text: 'Papers with collaborators', href: '/publications?collab=1' }}
          className="mb-2"
        />
        <ul className="divide-y divide-border border-b border-border">
          {funders.map(({ name, funded }) => (
            <li
              key={name}
              className="grid gap-x-10 gap-y-3 py-6 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]"
            >
              <h3 className="font-display text-xl leading-snug text-balance">{name}</h3>
              <ul className="space-y-2 text-muted-foreground">
                {funded.map((grant) => {
                  const [project] = projectsForGrant(grant.id)
                  const start = grantStartYear(grant)
                  const end = grantEndYear(grant)
                  return (
                    <li key={grant.id} className="flex items-baseline justify-between gap-6">
                      {project ? (
                        <Link
                          href={`/projects/${project.slug}`}
                          className="text-pretty text-foreground underline decoration-border underline-offset-4 hover:decoration-ink"
                        >
                          {grant.title}
                        </Link>
                      ) : (
                        <span className="text-pretty">{grant.title}</span>
                      )}
                      {start && (
                        <span className="shrink-0 font-mono text-xs tabular-nums">
                          {end && end !== start ? `${start}–${end}` : start}
                        </span>
                      )}
                    </li>
                  )
                })}
              </ul>
            </li>
          ))}
        </ul>
        {collaborators.length > 0 && (
          <div className="grid gap-x-10 gap-y-3 pt-6 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
            <h3 className="font-display text-xl leading-snug">Collaborators</h3>
            <ul className="gap-x-10 space-y-2 text-muted-foreground sm:columns-2">
              {collaborators.map((org) => (
                <li key={org.id} className="break-inside-avoid text-pretty">
                  {org.name}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <ClosingNote
        heading="Curious about the work?"
        links={[
          { text: 'Explore research', href: '/research' },
          { text: 'Contact us', href: '/contact' },
        ]}
      />
    </>
  )
}
