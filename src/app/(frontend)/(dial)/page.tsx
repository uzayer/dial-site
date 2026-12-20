import Link from 'next/link'

import {
  PrimaryLink,
  SectionHeader,
  TextLink,
  ThemeSpotlight,
  sectionSpacing,
} from '@/components/dial/editorial'

import { FieldNote } from '@/components/dial/field-note'
import { CircleMark, MarginNote, SquiggleText, SquiggleUnderline } from '@/components/dial/marks'
import { PageHeader } from '@/components/dial/page-header'
import { PartnerSentence } from '@/components/dial/partner-sentence'
import { PersonFaces } from '@/components/dial/person-chip'
import { ProjectSheet } from '@/components/dial/project-sheet'
import { FlatPublicationList } from '@/components/dial/publications1'
import { ResearchScrollHero } from '@/components/dial/research-scroll-hero'
import { Snapshot, SnapshotStrip } from '@/components/dial/snapshot'
import { displaySectionTitle, label } from '@/lib/dial/typography'
import { cn } from '@/lib/utils'
import { getDial } from '@/lib/dial/data/get'
import { formatFull, isUpcoming } from '@/lib/dial/news'

const AUDIENCES = [
  {
    label: 'Students',
    text: 'Undergraduate and graduate researchers learning to build with care.',
  },
  {
    label: 'Collaborators',
    text: (
      <>
        Researchers who want co-authored, <span className="whitespace-nowrap">co-designed</span>{' '}
        work.
      </>
    ),
  },
  {
    label: 'Partners',
    text: 'Universities, NGOs, funders, and community groups.',
  },
]

/**
 * A filled action and a text link, side by side from `sm`. On a phone they
 * stack, and stacked a bare text link sat under the pill's edge while the
 * pill's words began a padding further in, so neither edge lined up. There the
 * link is drawn as an outline pill of the same height and padding: two
 * buttons on one left edge, their words on one left edge too.
 */
const heroActions = 'mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-8'
const secondaryAction =
  'text-muted-foreground hover:text-foreground max-sm:rounded-full max-sm:border max-sm:border-border max-sm:px-5 max-sm:py-2.5 max-sm:text-foreground'

export default async function Home() {
  const {
    labInfo,
    researchThemes,
    publicationsByYear,
    featuredPublications,
    featuredProjects,
    homePartnerOrganizations,
    labStats,
    themeStats,
    highlightAuthors,
    toPublicationYears,
    toProjectSheetEntry,
    snapshots,
    awardsForProject,
    awardsForPublication,
    director,
    publicTeam,
    newsEntries,
  } = await getDial()
  const stats = labStats()
  const isBestPaper = (pub: Parameters<typeof awardsForPublication>[0]) =>
    awardsForPublication(pub).some((award) => award.category === 'best-paper')
  const [labPhoto] = snapshots('dial-hci-research-symposium-2023')
  const headline = (labInfo.headline ?? labInfo.name).trim()
  // The pencilled circle goes round the last word.
  const lastWord = headline.lastIndexOf(' ') + 1
  const allPublications = publicationsByYear()
  const featured = featuredPublications()
  // Three papers: the featured ones, or when none are marked, the best papers
  // and then the most recent.
  const selected = (
    featured.length > 0
      ? featured
      : [...new Set([...allPublications.filter(isBestPaper).slice(0, 2), ...allPublications])]
  ).slice(0, 3)
  // Every project switched on as "On the home page" in the dashboard. The first
  // with an award leads; the rest keep record order.
  const featuredWork = featuredProjects()
  const awarded = featuredWork.find((project) => awardsForProject(project).length > 0)
  const leadProjects = [...new Set(awarded ? [awarded, ...featuredWork] : featuredWork)]
  const pi = director()
  const members = publicTeam().filter((m) => m.roleGroup !== 'alumni' && m.role !== 'director')
  // Photographs first: a row of initials introduces nobody.
  const faces = [
    ...(pi ? [pi] : []),
    ...members.filter((m) => m.photo),
    ...members.filter((m) => !m.photo),
  ].map((m) => ({
    name: m.name,
    seed: m.slug,
    photo: m.photo,
  }))
  const latestNews = newsEntries()
    .filter((entry) => !isUpcoming(entry.date))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]

  // Which three themes lead is derived, not curated. `featured` on the records
  // is an editorial flag from the prototype and marks six of nine, which is not
  // a shortlist; counting the projects and papers actually filed against each
  // theme is both defensible ("this is where the work is", which is what the
  // section claims) and self-maintaining — a Lab Editor never has to revisit it,
  // and it cannot go stale the way a hand-picked three would.
  const rankedThemes = researchThemes
    .map((theme) => {
      const counts = themeStats(theme.id)
      return {
        slug: theme.slug,
        title: theme.title,
        description: theme.shortDescription,
        projectCount: counts.projects,
        publicationCount: counts.publications,
        weight: counts.projects + counts.publications,
      }
    })
    .sort((a, b) => b.weight - a.weight)
  const leadThemes = rankedThemes.slice(0, 3)
  // The rest keep the taxonomy's own order, so the line reads as the lab's
  // list rather than as a leaderboard continuing past third place.
  const restOrder = new Set(rankedThemes.slice(3).map((t) => t.slug))
  const restThemes = rankedThemes
    .filter((t) => restOrder.has(t.slug))
    .sort(
      (a, b) =>
        researchThemes.findIndex((t) => t.slug === a.slug) -
        researchThemes.findIndex((t) => t.slug === b.slug),
    )

  return (
    <>
      {/* Children render inside the panel that rises over the list. */}
      <ResearchScrollHero>
        <PageHeader
          title={
            <>
              {headline.slice(0, lastWord)}
              {/* The circle is drawn close, so it clears the word before it and
                  the line above. From md the word is also nudged right; on a
                  phone that would push it onto a line of its own. */}
              <span className="relative inline-block md:ml-[0.2em]">
                {headline.slice(lastWord)}
                <CircleMark className="-top-1.5 left-[-0.22em] h-[calc(100%+1.25rem)] w-[calc(100%+0.75em)] md:left-[-0.32em] md:h-[calc(100%+1.5rem)] md:w-[calc(100%+1.1em)]" />
              </span>
            </>
          }
          description={labInfo.intro ?? labInfo.tagline ?? ''}
          facts={[
            { value: String(stats.publications), label: 'Publications' },
            { value: String(stats.labAwards), label: 'Awards' },
          ]}
          plain
          aside={labPhoto && <Snapshot photo={labPhoto} sizes="(max-width: 512px) 80vw, 26.5rem" />}
          animateIn={false}
          className="py-0 md:py-0"
        >
          <div className={heroActions}>
            <PrimaryLink href="/research">Explore the research</PrimaryLink>
            <TextLink href="/join-us" className={secondaryAction}>
              Join the lab
            </TextLink>
          </div>
        </PageHeader>
        <div className="container">
          <div className="mt-12 border-t border-border pt-8">
            <PartnerSentence partners={homePartnerOrganizations()} />
            <TextLink href="/about#collaborators" className="mt-6">
              All funders and collaborators
            </TextLink>
          </div>
        </div>
      </ResearchScrollHero>

      {/* The work comes before the categories it is filed under: one project
          says more about the lab than a list of nine fields. */}
      <section className={cn('container', sectionSpacing)}>
        <SectionHeader
          label="Projects"
          title="What the work looks like on the ground"
          link={{ text: `All ${stats.projects} projects`, href: '/projects' }}
          className="mb-10"
        />
        <ProjectSheet projects={leadProjects.map(toProjectSheetEntry)} />
      </section>

      <section className={cn('container', sectionSpacing, 'relative')}>
        <SectionHeader
          label="Research"
          title="Where social need and technical systems meet"
          description="Nine areas, all asking how technology can work for the people it usually leaves out."
          link={{ text: 'All nine areas', href: '/research' }}
          className="mb-8"
        />
        <ThemeSpotlight lead={leadThemes} rest={restThemes} />
      </section>

      <section className={cn('container', sectionSpacing)}>
        <SectionHeader
          label="Publications"
          title="Selected work"
          link={{ text: 'All publications', href: '/publications' }}
          className="mb-6"
        />
        <FlatPublicationList
          yearGroups={toPublicationYears(selected)}
          highlightAuthors={highlightAuthors()}
          showYear
        />
      </section>

      {/* About DIAL, as a notebook page rather than two columns of type: the
          heading with a sourced note pencilled under it, and the prose. */}
      <section className={cn('container', sectionSpacing)}>
        <div
          data-reveal
          className="relative grid gap-10 pt-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-16"
        >
          <span aria-hidden className="reveal-rule absolute inset-x-0 top-0 h-px bg-border" />
          <div className="reveal-item flex flex-col gap-8">
            <div>
              <p className={cn(label, 'mb-3')}>About DIAL</p>
              <h2 className={cn(displaySectionTitle, 'text-balance')}>
                Locally appropriate, <span className="whitespace-nowrap">low-cost</span>,
                explainable.
              </h2>
            </div>
            <FieldNote
              source={`${labInfo.institution}, ${labInfo.hciResearchSince}`}
              className="max-lg:hidden"
            >
              Before it had a name, DIAL was a few people at {labInfo.institution} starting HCI
              research with Google, in {labInfo.hciResearchSince}.
            </FieldNote>
          </div>
          <div className="reveal-item max-w-prose space-y-5 leading-relaxed text-pretty text-muted-foreground md:text-lg">
            <p>
              <span className="text-foreground">
                DIAL—the Design Inclusion and Access Lab at North South University—
              </span>
              builds technology for inclusion and access in Dhaka.
            </p>
            <p>
              We do research with communities, through field visits, interviews, participatory
              design, and iterative prototyping, then translate findings into tools people can
              actually use.
            </p>
            <TextLink href="/about" className="pt-2 text-base">
              About the lab
            </TextLink>
          </div>
        </div>

        {/* Who is here, and what they did last: names and a date say the lab is
            alive better than the older photographs can. */}
        <div className="mt-12 grid gap-10 border-t border-border pt-6 md:grid-cols-2 md:gap-16">
          <div>
            <p className={cn(label, 'mb-4')}>People</p>
            <PersonFaces people={faces} size="lg" max={6} />
            <p className="mt-4 text-pretty text-muted-foreground">
              {pi && (
                <>
                  Led by{' '}
                  <Link href={`/people/${pi.slug}`} className="relative text-foreground">
                    {pi.name}
                    <SquiggleUnderline />
                  </Link>
                  , with{' '}
                </>
              )}
              {members.length} researchers, students and collaborators.
            </p>
            <TextLink href="/people" className="mt-4">
              Meet the team
            </TextLink>
          </div>
          {latestNews && (
            <div>
              <p className={cn(label, 'mb-4')}>Latest news</p>
              <Link href={`/news/${latestNews.slug}`} className="group block">
                <SquiggleText className="font-display text-xl leading-snug text-balance">
                  {latestNews.title}
                </SquiggleText>
              </Link>
              <p className="mt-2 text-sm text-muted-foreground">
                {formatFull(latestNews.date, latestNews.datePrecision)}
              </p>
              <TextLink href="/news" className="mt-4">
                All news
              </TextLink>
            </div>
          )}
        </div>
      </section>

      <section className={cn('container', sectionSpacing)}>
        <SectionHeader
          label="Work with us"
          title="Research with purpose. Join the lab."
          description="DIAL welcomes people who want rigorous technology work to stay accountable to real human needs."
          className="mb-2"
        />
        <dl className="grid gap-x-12 md:grid-cols-3">
          {AUDIENCES.map((audience) => (
            <div key={audience.label} className="border-b border-border py-6">
              <dt className="font-display flex items-end gap-2 text-2xl">
                {audience.label}
                {/* Restates what /join-us says in full; the note never carries
                    anything the site does not state as real text. */}
                {audience.label === 'Students' && <MarginNote>no prerequisites</MarginNote>}
              </dt>
              <dd className="mt-2 text-pretty text-muted-foreground">{audience.text}</dd>
            </div>
          ))}
        </dl>
        <SnapshotStrip
          photos={snapshots(
            'sigchi-summer-school-2019-bangladesh',
            'bangla-computational-linguistics-2018',
            'hci-workshop-nsu-2018',
          )}
          className="mt-8"
        />
        <div className={cn(heroActions, 'mt-10')}>
          <PrimaryLink href="/join-us">Join the lab</PrimaryLink>
          <TextLink href="/contact" className={secondaryAction}>
            Start a collaboration
          </TextLink>
        </div>
      </section>
    </>
  )
}
