'use client'

import { useMemo, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { flushSync } from 'react-dom'
import { ArrowRight, BookOpen, Trophy } from 'lucide-react'

import { SegmentedControl } from '@/components/dial/segmented-control'
import { FadeScroller } from '@/components/dial/fade-scroller'
import { EmptySketch, SquiggleText } from '@/components/dial/marks'
import { PersonFaces, type Person } from '@/components/dial/person-chip'
import { listEnter, listStagger } from '@/lib/dial/motion'
import { cn } from '@/lib/utils'

/**
 * The one Project presentation (labs/dial/frontend.md, "Shared presentation
 * contracts"): the same row renders on /projects, Research Theme pages, and
 * Team Member profiles.
 */
export interface ProjectEntry {
  id: string
  slug: string
  title: string
  /** Bengali/local name, when the source gives one. */
  localName?: string | null
  abstract: string
  /** Research Theme titles, primary first. */
  themes: string[]
  /** null when no source states the status. */
  status: 'ongoing' | 'completed' | null
  leadResearcher: string | null
  award?: { title: string }
  publicationCount: number
  /** The people the site shows, lead first. */
  team: Person[]
}

type StatusFilter = 'all' | 'ongoing' | 'completed'

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'completed', label: 'Completed' },
]

const PAGE_SIZE = 12
/** Below this, filters cost more attention than they save. */
const FILTER_THRESHOLD = 5

// ─── Index ───────────────────────────────────────────────────────────────────

interface ProjectIndexProps {
  projects: ProjectEntry[]
  /** Show the Research Theme filter (the directory page only). */
  themeFilter?: boolean
  initialTheme?: string | null
  initialStatus?: StatusFilter
  onFiltersChange?: (filters: { theme: string | null; status: StatusFilter }) => void
  /** Heading level for project rows (2 on directory page, 3 under a section heading). */
  headingLevel?: 2 | 3
  className?: string
}

const ProjectIndex = ({
  projects,
  themeFilter = false,
  initialTheme = null,
  initialStatus = 'all',
  onFiltersChange,
  headingLevel = 2,
  className,
}: ProjectIndexProps) => {
  const [theme, setTheme] = useState<string | null>(initialTheme)
  const [status, setStatus] = useState<StatusFilter>(initialStatus)
  const [showAll, setShowAll] = useState(false)

  const showFilters = projects.length >= FILTER_THRESHOLD

  const themeCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const p of projects) for (const t of p.themes) counts.set(t, (counts.get(t) ?? 0) + 1)
    return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b))
  }, [projects])

  const byTheme = projects.filter((p) => theme === null || p.themes.includes(theme))
  const statusCount = (s: StatusFilter) =>
    s === 'all' ? byTheme.length : byTheme.filter((p) => p.status === s).length

  // Ongoing work first; otherwise keep the record order.
  const sorted = byTheme
    .filter((p) => status === 'all' || p.status === status)
    .sort((a, b) => Number(b.status === 'ongoing') - Number(a.status === 'ongoing'))
  const visible = showAll ? sorted : sorted.slice(0, PAGE_SIZE)

  const update = (next: { theme?: string | null; status?: StatusFilter }) => {
    const filters = {
      theme: next.theme !== undefined ? next.theme : theme,
      status: next.status ?? status,
    }
    setTheme(filters.theme)
    setStatus(filters.status)
    setShowAll(false)
    onFiltersChange?.(filters)
  }

  return (
    <div className={className}>
      {showFilters && (
        // Status above, themes on a row of their own: side by side, half the
        // themes were pushed out of sight even on a wide screen.
        <div className="flex flex-col gap-5 border-b border-border">
          <SegmentedControl
            label="Filter by status"
            options={STATUS_OPTIONS.map((o) => ({ ...o, count: statusCount(o.value) }))}
            value={status}
            onChange={(value) => update({ status: value })}
            className={cn('shrink-0', !themeFilter && 'mb-3')}
          />

          {themeFilter && (
            <FadeScroller
              className="-mx-4 min-w-0 px-4"
              contentClassName="flex gap-x-6 md:flex-wrap md:gap-y-1"
              label="Filter by Research Theme"
            >
              <ThemeTab
                active={theme === null}
                count={projects.length}
                onClick={() => update({ theme: null })}
              >
                All themes
              </ThemeTab>
              {themeCounts.map(([t, count]) => (
                <ThemeTab
                  key={t}
                  active={theme === t}
                  count={count}
                  onClick={() => update({ theme: t })}
                >
                  {t}
                </ThemeTab>
              ))}
            </FadeScroller>
          )}
          <p aria-live="polite" className="sr-only">
            Showing {sorted.length} {sorted.length === 1 ? 'project' : 'projects'}
          </p>
        </div>
      )}

      {visible.length > 0 ? (
        <ol className={cn('divide-y divide-border', !showFilters && 'border-t border-border')}>
          {visible.map((project, i) => (
            // Rows a filter brings in rise into place; rows that stay are untouched.
            <li key={project.id} className={listEnter} style={listStagger(i)}>
              <ProjectRow project={project} index={i + 1} headingLevel={headingLevel} />
            </li>
          ))}
        </ol>
      ) : (
        <p className="flex flex-col items-start gap-4 py-16 text-muted-foreground">
          <EmptySketch />
          No projects match these filters.{' '}
          <button
            type="button"
            className="text-foreground underline underline-offset-4"
            onClick={() => update({ theme: null, status: 'all' })}
          >
            Clear filters
          </button>
        </p>
      )}

      {sorted.length > PAGE_SIZE && (
        <button
          type="button"
          onClick={(event) => {
            const button = event.currentTarget
            const top = button.getBoundingClientRect().top
            flushSync(() => setShowAll(!showAll))
            // Collapsing takes two dozen rows out from above the button. Scroll
            // with it, so the reader stays where they pressed.
            if (showAll) window.scrollBy(0, button.getBoundingClientRect().top - top)
          }}
          className="mt-8 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          {showAll ? 'Show fewer' : `Show all ${sorted.length} projects`}
        </button>
      )}
    </div>
  )
}

const ThemeTab = ({
  active,
  count,
  onClick,
  children,
}: {
  active: boolean
  count: number
  onClick: () => void
  children: React.ReactNode
}) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={cn(
      'ease-snappy relative shrink-0 pb-3 text-sm whitespace-nowrap transition-colors duration-150',
      'after:bg-brand after:ease-snappy after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:transition-transform after:duration-200',
      active
        ? 'text-foreground after:scale-x-100'
        : 'text-muted-foreground after:scale-x-0 hover:text-foreground',
    )}
  >
    {children}
    <sup className="ml-0.5 text-[0.65rem] text-muted-foreground tabular-nums">{count}</sup>
  </button>
)

// ─── Row ─────────────────────────────────────────────────────────────────────

/**
 * The mark shows the name's first letter. For Bengali that is the base
 * consonant alone (জ, not the conjunct জ্যো), which reads as a letterform and
 * fits the tile.
 */
function firstLetter(text: string): string {
  return [...text.trim()][0] ?? ''
}

const ProjectMark = ({ project, className }: { project: ProjectEntry; className?: string }) => (
  // A printed block: halftone dots behind the letter and one ink per state.
  // It rests squarely; the letter supplies the small hover response below.
  <div
    aria-hidden
    className={cn(
      'sticker relative grid shrink-0 place-items-center overflow-hidden rounded-[0.7rem]',
      project.award
        ? 'bg-ink/12 text-ink'
        : project.status === 'ongoing'
          ? 'bg-brand/12 text-brand'
          : 'bg-muted text-foreground/60',
      className,
    )}
  >
    <span aria-hidden className="halftone absolute inset-0 opacity-25" />
    {/* The letter lifts when its row is hovered: a small, playful answer to
        the pointer, and the model for every printed mark on the site (the
        `.mark-lift` utility). Pointer devices only; reduced motion keeps it
        still. */}
    <span className="mark-lift font-display leading-none select-none">
      {firstLetter(project.localName ?? project.title)}
    </span>
  </div>
)

const StatusLabel = ({ status }: { status: ProjectEntry['status'] }) =>
  status ? (
    <span
      className={cn(
        'inline-flex items-center gap-1.5',
        status === 'ongoing' ? 'text-brand' : 'text-muted-foreground',
      )}
    >
      <span
        className={cn(
          'size-2 rounded-full',
          status === 'ongoing' ? 'bg-brand ring-brand/25 ring-2' : 'bg-muted-foreground/40',
        )}
      />
      {status === 'ongoing' ? 'Ongoing' : 'Completed'}
    </span>
  ) : null

const AwardPill = ({ title, className }: { title: string; className?: string }) => (
  <p
    className={cn(
      'border-ink/35 bg-ink/8 text-ink inline-flex items-center gap-1.5 rounded-[0.8rem] border px-2.5 py-1 text-xs',
      className,
    )}
  >
    <Trophy aria-hidden className="size-3 shrink-0" />
    <span className="sr-only">Award: </span>
    {title}
  </p>
)

const PublicationCount = ({ count }: { count: number }) => (
  <span className="inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums">
    <BookOpen aria-hidden className="size-4" />
    {count} publication{count === 1 ? '' : 's'}
  </span>
)

/**
 * The name, its state and the mark are one lockup; the abstract follows at the
 * row's own width, and the facts close it: what it is about, who does it, what
 * came out of it. On desktop the facts are the row's right-hand column.
 *
 * The team is drawn, not counted: the faces say how many, and the words are
 * left for who leads.
 */
const ProjectRow = ({
  project,
  index,
  headingLevel = 2,
}: {
  project: ProjectEntry
  index: number
  headingLevel?: 2 | 3
}) => {
  const Heading = headingLevel === 3 ? 'h3' : 'h2'
  return (
    <Link
      href={`/projects/${project.slug}`}
      className={cn(
        'group -mx-4 grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-x-4 rounded-lg px-4 py-7',
        'md:grid-cols-[2rem_7rem_minmax(0,1fr)_16rem] md:grid-rows-[auto_1fr] md:items-start md:gap-x-8 md:py-10',
        // No hover wash: the letter and the title's squiggle are the row's
        // answer. Pressing still gives, which is feedback rather than hover.
        'ease-snappy transition-[scale,background-color] duration-150 active:scale-[0.99] active:bg-muted/60',
      )}
    >
      <span className="hidden pt-1 font-mono text-xs text-muted-foreground tabular-nums md:row-span-2 md:block">
        {String(index).padStart(2, '0')}
      </span>

      <ProjectMark
        project={project}
        // Level with the first line of a name that wraps, not its middle.
        className="size-14 self-start text-4xl md:row-span-2 md:size-28 md:text-8xl"
      />

      <div className="min-w-0">
        {/* The local name is Bengali: `lang` so it is voiced, not spelled. */}
        <Heading
          lang={project.localName ? 'bn' : undefined}
          className="font-display text-2xl leading-tight md:text-3xl"
        >
          <SquiggleText>{project.localName ?? project.title}</SquiggleText>
        </Heading>
        {(project.localName || project.status) && (
          <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
            {project.localName && <span>{project.title}</span>}
            <StatusLabel status={project.status} />
          </p>
        )}
      </div>

      {/* The arrow is for a phone, which has no hover to reveal a link by. On
        a pointer device the letter's lift is the row's answer; a turning
        arrow beside it made three responses to one hover. */}
      <ArrowRight className="size-4 text-muted-foreground md:hidden" />

      <div className="col-span-full mt-4 md:col-span-1 md:col-start-3 md:row-start-2 md:mt-3">
        <p className="line-clamp-3 max-w-prose text-pretty text-muted-foreground md:line-clamp-2">
          {project.abstract}
        </p>
        {project.award && <AwardPill title={project.award.title} className="mt-4" />}
      </div>

      <dl className="col-span-full mt-5 flex flex-col gap-3 text-sm text-muted-foreground md:col-span-1 md:col-start-4 md:row-span-2 md:row-start-1 md:mt-0 md:pt-1.5">
        {project.themes.length > 0 && (
          <div>
            <dt className="sr-only">Research Themes</dt>
            <dd className="text-pretty">{project.themes.join(', ')}</dd>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 md:flex-col md:items-start md:gap-y-3">
          {project.team.length > 0 && (
            <div>
              <dt className="sr-only">Team</dt>
              <dd className="flex items-center gap-2.5">
                <PersonFaces people={project.team} max={3} />
                {project.leadResearcher && (
                  <span>
                    Led by <span className="text-foreground">{project.leadResearcher}</span>
                  </span>
                )}
                {project.team.length > 1 && (
                  <span className="sr-only">, {project.team.length} people</span>
                )}
              </dd>
            </div>
          )}
          {project.publicationCount > 0 && (
            <div>
              <dt className="sr-only">Output</dt>
              <dd>
                <PublicationCount count={project.publicationCount} />
              </dd>
            </div>
          )}
        </div>
      </dl>
    </Link>
  )
}

// ─── Directory (URL-backed) ──────────────────────────────────────────────────

/**
 * ProjectIndex with filters mirrored into the URL (?theme=&status=) so a
 * filtered directory can be shared. Needs a Suspense boundary for
 * useSearchParams; render a plain ProjectIndex as the fallback.
 */
const ProjectDirectory = (
  props: Omit<ProjectIndexProps, 'initialTheme' | 'initialStatus' | 'onFiltersChange'>,
) => {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const rawStatus = searchParams.get('status')
  const initialStatus: StatusFilter =
    rawStatus === 'ongoing' || rawStatus === 'completed' ? rawStatus : 'all'

  const themeParam = searchParams.get('theme')
  const urlKey = `${themeParam ?? ''}|${initialStatus}`

  return (
    <ProjectIndex
      key={urlKey}
      {...props}
      initialTheme={themeParam}
      initialStatus={initialStatus}
      onFiltersChange={({ theme, status }) => {
        const sp = new URLSearchParams()
        if (theme) sp.set('theme', theme)
        if (status !== 'all') sp.set('status', status)
        const qs = sp.toString()
        router.replace(`${pathname}${qs ? `?${qs}` : ''}`, { scroll: false })
      }}
    />
  )
}

export { AwardPill, ProjectDirectory, ProjectIndex, ProjectRow, PublicationCount, StatusLabel }
