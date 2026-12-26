import { ClosingNote } from '@/components/dial/closing-note'
import { sectionSpacing } from '@/components/dial/editorial'
import { PageHeader } from '@/components/dial/page-header'
import { ProjectThemeIndex, type GroupedProject } from '@/components/dial/project-theme-index'
import { ScrollRuler } from '@/components/dial/scroll-ruler'
import { cn } from '@/lib/utils'
import { getDial } from '@/lib/dial/data/get'

export const metadata = {
  title: 'Projects',
  description:
    'The complete directory of research projects from the Design Inclusion and Access Lab at North South University.',
}

export default async function ProjectsPage() {
  const { projects, researchThemes, toProjectEntry } = await getDial()
  const themeSlugByTitle = new Map(researchThemes.map((t) => [t.title, t.slug]))

  const entries: GroupedProject[] = projects.map((p) => {
    const entry = toProjectEntry(p)
    const primaryTheme = entry.themes[0] ?? 'Other'
    return {
      ...entry,
      primaryTheme,
      primaryThemeSlug: themeSlugByTitle.get(primaryTheme) ?? '',
    }
  })

  const ongoingCount = projects.filter((p) => p.status === 'ongoing').length
  return (
    <>
      <PageHeader
        art="field"
        title="Projects"
        facts={[
          { value: String(projects.length), label: 'Projects' },
          { value: String(ongoingCount), label: 'Ongoing' },
        ]}
      />

      <ScrollRuler />

      <section className={cn('container', sectionSpacing, 'pt-0 md:pt-0')}>
        <ProjectThemeIndex projects={entries} />
      </section>

      <ClosingNote
        heading="Want to work on projects like these?"
        links={[
          { text: 'Join the lab', href: '/join-us' },
          { text: 'Browse publications', href: '/publications' },
        ]}
      />
    </>
  )
}
