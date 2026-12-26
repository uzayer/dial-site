import { ClosingNote } from '@/components/dial/closing-note'
import { sectionSpacing } from '@/components/dial/editorial'
import { PageHeader } from '@/components/dial/page-header'
import { ResearchAtlas, type ResearchAtlasItem } from '@/components/dial/research-atlas'
import { ScrollRuler } from '@/components/dial/scroll-ruler'
import { cn } from '@/lib/utils'
import { getDial } from '@/lib/dial/data/get'

export const metadata = {
  title: 'Research',
  description:
    'What DIAL studies and how: nine research themes, and the projects under each, from the Design Inclusion and Access Lab at North South University.',
}

export default async function ResearchPage() {
  const {
    labInfo,
    researchThemes,
    labStats,
    themeStats,
    projectsByTheme,
    publicationsByTheme,
    toPublicationView,
  } = await getDial()
  const stats = labStats()

  const themes: ResearchAtlasItem[] = researchThemes.map((t) => {
    const counts = themeStats(t.id)
    return {
      slug: t.slug,
      title: t.title,
      plainly: t.stakes?.plainly ?? t.shortDescription ?? '',
      projectCount: counts.projects,
      publicationCount: counts.publications,
      projects: projectsByTheme(t.id)
        .slice(0, 5)
        .map((p) => ({
          slug: p.slug,
          title: p.title,
          ongoing: p.status === 'ongoing',
        })),
      topPubs: publicationsByTheme(t.id)
        .slice(0, 3)
        .map((pub) => {
          const view = toPublicationView(pub)
          return {
            id: pub.id,
            title: pub.title,
            venue: view.venue ?? null,
            year: pub.year,
          }
        }),
    }
  })

  return (
    <>
      <ScrollRuler />
      <PageHeader
        art="orbit"
        title="Research"
        facts={[
          { value: String(stats.ongoingProjects), label: 'Ongoing projects' },
          { value: String(stats.publications), label: 'Publications' },
          ...(labInfo.hciResearchSince
            ? [{ value: String(labInfo.hciResearchSince), label: 'Active since' }]
            : []),
        ]}
      />

      <section className={cn('container', sectionSpacing, 'pt-0 md:pt-0')}>
        <ResearchAtlas themes={themes} />
      </section>

      <ClosingNote
        heading="Research with the people it serves. Join the lab."
        links={[
          { text: 'Join the lab', href: '/join-us' },
          { text: 'Start a collaboration', href: '/contact' },
        ]}
      />
    </>
  )
}
