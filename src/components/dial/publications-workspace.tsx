'use client'

import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { Download, LockOpen, Search, Users, X } from 'lucide-react'

import { FadeScroller } from '@/components/dial/fade-scroller'
import { SquiggleUnderline } from '@/components/dial/marks'
import {
  NO_FILTERS,
  type Entry,
  type PubFilters,
  type ViewMode,
  applyFilters,
  facetCounts,
  groupCounts,
  isFiltered,
  toggleIn,
  viewOptions,
} from '@/components/dial/publication-filters'
import {
  PublicationsSection,
  type Publication,
  type PublicationYear,
} from '@/components/dial/publications1'
import { SegmentedControl } from '@/components/dial/segmented-control'
import { cn } from '@/lib/utils'

const VIEWS: ViewMode[] = ['all', 'venue', 'theme', 'type']

function readFilters(sp: URLSearchParams): PubFilters {
  const view = sp.get('view') as ViewMode | null
  return {
    view: view && VIEWS.includes(view) ? view : 'all',
    q: sp.get('q') ?? '',
    years: sp.getAll('year').map(Number).filter(Number.isFinite),
    venues: sp.getAll('venue'),
    themes: sp.getAll('theme'),
    types: sp.getAll('type'),
    openAccess: sp.get('open') === '1',
    collaboration: sp.get('collab') === '1',
  }
}

function writeFilters(f: PubFilters): string {
  const sp = new URLSearchParams()
  if (f.view !== 'all') sp.set('view', f.view)
  if (f.q.trim()) sp.set('q', f.q.trim())
  for (const year of f.years) sp.append('year', String(year))
  for (const venue of f.venues) sp.append('venue', venue)
  for (const theme of f.themes) sp.append('theme', theme)
  for (const type of f.types) sp.append('type', type)
  if (f.openAccess) sp.set('open', '1')
  if (f.collaboration) sp.set('collab', '1')
  return sp.toString()
}

function YearHistogram({
  years,
  counts,
  selected,
  onToggle,
}: {
  years: number[]
  counts: Map<number, number>
  selected: number[]
  onToggle: (year: number) => void
}) {
  const max = Math.max(1, ...years.map((y) => counts.get(y) ?? 0))
  const labelled = (year: number, i: number) => i === 0 || i === years.length - 1 || year % 5 === 0

  return (
    <FadeScroller
      label="Filter by year"
      className="-mx-1 px-1 pt-1"
      contentClassName="flex min-w-full w-fit items-end gap-0.5"
    >
      {years.map((year, i) => {
        const count = counts.get(year) ?? 0
        const active = selected.includes(year)
        return (
          <button
            key={year}
            type="button"
            aria-pressed={active}
            disabled={count === 0 && !active}
            title={`${year} · ${count}`}
            onClick={() => onToggle(year)}
            className="group/bar flex min-w-6 flex-1 flex-col items-center gap-1 disabled:cursor-default"
          >
            <span className="sr-only">
              {year}, {count} publications
            </span>
            <span className="flex h-8 w-full items-end">
              <span
                style={{
                  height: `${Math.max(count === 0 ? 5 : 14, Math.round((count / max) * 100))}%`,
                }}
                className={cn(
                  'ease-snappy w-full rounded-t-[1px] transition-colors duration-150',
                  active
                    ? 'bg-brand'
                    : count === 0
                      ? 'bg-foreground/10'
                      : 'bg-foreground/45 group-hover/bar:bg-brand/60',
                )}
              />
            </span>
            <span
              aria-hidden
              className={cn(
                'text-[0.6rem] tabular-nums transition-opacity duration-150',
                active ? 'text-foreground opacity-100' : 'text-muted-foreground',
                !active && (labelled(year, i) ? 'opacity-100' : 'opacity-0'),
              )}
            >
              {String(year).slice(2)}
            </span>
          </button>
        )
      })}
    </FadeScroller>
  )
}

interface PublicationsWorkspaceProps {
  yearGroups: PublicationYear[]
  highlightAuthors?: string[]
  filters?: PubFilters
  onFiltersChange?: (next: PubFilters) => void
}

/**
 * Split Facet Rail workspace: persistent left sidebar for search, year
 * histogram, top venues, open-access/collaboration toggles, and bulk BibTeX,
 * paired with the production PublicationsSection on the right.
 */
export function PublicationsWorkspace({
  yearGroups,
  highlightAuthors,
  filters: controlledFilters,
  onFiltersChange,
}: PublicationsWorkspaceProps) {
  const [ownFilters, setOwnFilters] = useState<PubFilters>(NO_FILTERS)
  const filters = controlledFilters ?? ownFilters
  const setFilters = onFiltersChange ?? setOwnFilters

  const entries = useMemo<Entry<Publication>[]>(
    () => yearGroups.flatMap((yg) => yg.publications.map((pub) => ({ pub, year: yg.year }))),
    [yearGroups],
  )
  const allYears = useMemo(
    () => [...new Set(entries.map((e) => e.year))].sort((a, b) => a - b),
    [entries],
  )
  // Defer heavy facet recomputation while typing so the search input stays
  // responsive on every keystroke.
  const deferredFilters = useDeferredValue(filters)
  const counts = useMemo(() => facetCounts(entries, deferredFilters), [entries, deferredFilters])
  const visible = useMemo(() => applyFilters(entries, deferredFilters), [entries, deferredFilters])
  const groups = useMemo(() => groupCounts(visible), [visible])

  const topVenueNames = useMemo(() => {
    const totals = new Map<string, number>()
    for (const { pub } of entries) {
      if (pub.venue) totals.set(pub.venue, (totals.get(pub.venue) ?? 0) + 1)
    }
    return [...totals.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([venue]) => venue)
  }, [entries])

  const topVenues = useMemo(
    () => topVenueNames.map((venue) => [venue, counts.venues.get(venue) ?? 0] as const),
    [topVenueNames, counts.venues],
  )

  const filtered = isFiltered(filters)

  return (
    <div className="container pt-8 pb-16">
      <div className="grid gap-10 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-14">
        <search
          aria-label="Filter publications"
          className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start"
        >
          <div className="relative">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-0 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              value={filters.q}
              onChange={(e) => setFilters({ ...filters, q: e.target.value })}
              placeholder="Search titles, authors, venues…"
              aria-label="Search publications"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="search"
              className="w-full border-b border-input bg-transparent py-1.5 pr-8 pl-6 text-base outline-none placeholder:text-muted-foreground focus:border-foreground md:text-sm [&::-webkit-search-cancel-button]:hidden"
            />
            {filters.q.trim() && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setFilters({ ...filters, q: '' })}
                className="absolute top-1/2 right-0 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:text-foreground"
              >
                <X aria-hidden className="size-3.5" />
              </button>
            )}
          </div>

          {allYears.length > 1 && (
            <YearHistogram
              years={allYears}
              counts={counts.years}
              selected={filters.years}
              onToggle={(year) => setFilters({ ...filters, years: toggleIn(filters.years, year) })}
            />
          )}

          <SegmentedControl
            label="Group publications"
            size="sm"
            options={viewOptions(groups)}
            value={filters.view}
            onChange={(view) => setFilters({ ...filters, view })}
          />

          <ul className="space-y-1 border-t border-border pt-4 text-sm">
            {topVenues.map(([venue, count]) => {
              const active = filters.venues.includes(venue)
              const dead = count === 0 && !active
              return (
                <li key={venue}>
                  <button
                    type="button"
                    aria-pressed={active}
                    disabled={dead}
                    onClick={() =>
                      setFilters({ ...filters, venues: toggleIn(filters.venues, venue) })
                    }
                    className={cn(
                      'ease-snappy flex w-full items-baseline justify-between rounded px-2 py-1 text-left transition-colors duration-150',
                      active
                        ? 'bg-foreground text-background'
                        : dead
                          ? 'text-muted-foreground/40'
                          : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <span className="truncate">{venue}</span>
                    <span className="font-mono text-xs tabular-nums opacity-70">{count}</span>
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="flex flex-wrap gap-2 border-t border-border pt-4">
            <button
              type="button"
              aria-pressed={filters.openAccess}
              disabled={counts.openAccess === 0 && !filters.openAccess}
              onClick={() => setFilters({ ...filters, openAccess: !filters.openAccess })}
              className={cn(
                'ease-snappy inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors duration-150',
                filters.openAccess
                  ? 'border-brand bg-brand/10 text-foreground'
                  : 'border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground disabled:opacity-40',
              )}
            >
              <LockOpen aria-hidden className="size-3" />
              Open access
              <span className="tabular-nums">{counts.openAccess}</span>
            </button>
            <button
              type="button"
              aria-pressed={filters.collaboration}
              disabled={counts.collaboration === 0 && !filters.collaboration}
              onClick={() => setFilters({ ...filters, collaboration: !filters.collaboration })}
              className={cn(
                'ease-snappy inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors duration-150',
                filters.collaboration
                  ? 'border-brand bg-brand/10 text-foreground'
                  : 'border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground disabled:opacity-40',
              )}
            >
              <Users aria-hidden className="size-3" />
              Collaborations
              <span className="tabular-nums">{counts.collaboration}</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border pt-4 text-xs">
            <p role="status" className="font-mono text-muted-foreground tabular-nums">
              {visible.length} of {entries.length}
            </p>
            {filtered && (
              <button
                type="button"
                onClick={() => setFilters({ ...NO_FILTERS, view: filters.view })}
                className="text-foreground underline decoration-border underline-offset-4 hover:decoration-current"
              >
                Clear filters
              </button>
            )}
          </div>

          <div className="border-t border-border pt-4">
            <a
              href="/publications.bib"
              download
              className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <Download
                aria-hidden
                className="ease-snappy size-3.5 transition-transform duration-200 group-hover:translate-y-px"
              />
              <span className="relative">
                Download all {entries.length} as BibTeX
                <SquiggleUnderline />
              </span>
            </a>
          </div>
        </search>

        <div className="min-w-0 [&>.container]:px-0 [&>.container]:pt-0">
          <PublicationsSection
            yearGroups={yearGroups}
            highlightAuthors={highlightAuthors}
            heading={null}
            showFilters={false}
            filters={filters}
            onFiltersChange={setFilters}
          />
        </div>
      </div>
    </div>
  )
}

export function PublicationsWorkspaceWithUrl(
  props: Omit<PublicationsWorkspaceProps, 'filters' | 'onFiltersChange'>,
) {
  const searchParams = useSearchParams()
  const pathname = usePathname()

  const [filters, setFilters] = useState<PubFilters>(() =>
    readFilters(new URLSearchParams(searchParams.toString())),
  )

  const current = searchParams.toString()
  const lastWrittenRef = useRef(current)

  useEffect(() => {
    if (current === lastWrittenRef.current) return
    lastWrittenRef.current = current
    setFilters(readFilters(new URLSearchParams(current)))
  }, [current])

  useEffect(() => {
    const next = writeFilters(filters)
    if (next === current) return
    // Shallow URL sync via History API: Next.js integrates replaceState with
    // useSearchParams without re-fetching this force-dynamic RSC payload on
    // every keystroke or facet toggle.
    const id = setTimeout(() => {
      lastWrittenRef.current = next
      window.history.replaceState(null, '', `${pathname}${next ? `?${next}` : ''}`)
    }, 250)
    return () => clearTimeout(id)
  }, [filters, current, pathname])

  return <PublicationsWorkspace {...props} filters={filters} onFiltersChange={setFilters} />
}
