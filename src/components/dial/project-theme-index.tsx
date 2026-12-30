import Link from 'next/link'

import { SquiggleText } from '@/components/dial/marks'
import { PersonFaces } from '@/components/dial/person-chip'
import {
  AwardPill,
  PublicationCount,
  StatusLabel,
  type ProjectEntry,
} from '@/components/dial/project-index'
import { ThemeGlyph, themeInkVar, themeTextInk } from '@/components/dial/theme-marks'
import { cn } from '@/lib/utils'

export interface GroupedProject extends ProjectEntry {
  primaryTheme: string
  primaryThemeSlug: string
}

function firstLetter(text: string): string {
  return [...text.trim()][0] ?? ''
}

/**
 * Projects grouped spatially under their primary Research Theme, with a jump
 * bar at the top. Position communicates the theme so rows stay focused on the
 * project's name, essence, team faces, and output.
 */
export function ProjectThemeIndex({ projects }: { projects: GroupedProject[] }) {
  const byTheme = new Map<string, { slug: string; items: GroupedProject[] }>()
  for (const project of projects) {
    const existing = byTheme.get(project.primaryTheme) ?? {
      slug: project.primaryThemeSlug,
      items: [],
    }
    existing.items.push(project)
    byTheme.set(project.primaryTheme, existing)
  }

  const groups = [...byTheme.entries()]
    .map(
      ([title, data]) =>
        [
          title,
          {
            ...data,
            items: data.items.toSorted(
              (a, b) => Number(b.status === 'ongoing') - Number(a.status === 'ongoing'),
            ),
          },
        ] as const,
    )
    .sort((a, b) => b[1].items.length - a[1].items.length)

  return (
    <div>
      <nav aria-label="Jump to research theme" className="mb-12 flex flex-wrap gap-2">
        {groups.map(([title, { slug, items }]) => (
          <a
            key={title}
            href={`#theme-${slug || title}`}
            style={slug ? ({ '--chip-ink': themeInkVar(slug) } as React.CSSProperties) : undefined}
            className="riso-chip group inline-flex items-center gap-2 rounded-full bg-secondary px-3.5 py-1.5 text-sm text-secondary-foreground"
          >
            {slug && (
              <span className="mark-lift shrink-0">
                <ThemeGlyph slug={slug} className="size-4" />
              </span>
            )}
            <span className="chip-label">{title}</span>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {items.length}
            </span>
          </a>
        ))}
      </nav>

      <div className="space-y-16">
        {groups.map(([title, { slug, items }]) => (
          <section
            key={title}
            id={`theme-${slug || title}`}
            className="grid scroll-mt-24 gap-x-12 gap-y-6 lg:grid-cols-[17rem_minmax(0,1fr)]"
          >
            <div className="flex items-center gap-4 lg:sticky lg:top-24 lg:flex-col lg:items-start lg:self-start">
              {slug && <ThemeGlyph slug={slug} className="size-12 md:size-14" />}
              <h2
                className={cn(
                  'font-display text-2xl leading-snug md:text-3xl',
                  slug && themeTextInk(slug),
                )}
              >
                {slug ? (
                  <Link
                    href={`/research/${slug}`}
                    style={{ '--squiggle-ink': themeInkVar(slug) } as React.CSSProperties}
                    className="group inline-block"
                  >
                    <SquiggleText>{title}</SquiggleText>
                  </Link>
                ) : (
                  title
                )}
              </h2>
            </div>

            <ol className="divide-y divide-border border-y border-border">
              {items.map((project) => (
                <li key={project.id}>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="group ease-snappy -mx-4 grid items-start gap-x-6 gap-y-3 rounded-lg px-4 py-6 transition-[scale] duration-150 active:scale-[0.99] motion-reduce:active:scale-100 sm:grid-cols-[4rem_minmax(0,1fr)_auto]"
                  >
                    <div
                      aria-hidden
                      className={cn(
                        'sticker relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-[0.7rem]',
                        project.award
                          ? 'bg-ink/12 text-ink'
                          : project.status === 'ongoing'
                            ? 'bg-brand/12 text-brand'
                            : 'bg-muted text-foreground/60',
                      )}
                    >
                      <span className="halftone absolute inset-0 opacity-25" />
                      <span className="mark-lift font-display text-4xl leading-none select-none">
                        {firstLetter(project.localName ?? project.title)}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h3
                          lang={project.localName ? 'bn' : undefined}
                          className="font-display text-2xl leading-tight"
                        >
                          <SquiggleText>{project.localName ?? project.title}</SquiggleText>
                        </h3>
                        {project.status === 'ongoing' && (
                          <span className="text-sm">
                            <StatusLabel status="ongoing" />
                          </span>
                        )}
                      </div>
                      {project.localName && (
                        <p className="mt-0.5 text-sm text-muted-foreground">{project.title}</p>
                      )}
                      <p className="mt-2 line-clamp-2 max-w-prose text-sm text-pretty text-muted-foreground">
                        {project.abstract}
                      </p>
                      {project.award && <AwardPill title={project.award.title} className="mt-3" />}
                    </div>

                    <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:pt-1">
                      <PersonFaces people={project.team} size="sm" max={3} />
                      {project.publicationCount > 0 && (
                        <span className="text-sm text-muted-foreground">
                          <PublicationCount count={project.publicationCount} />
                        </span>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  )
}
