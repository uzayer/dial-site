'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, ChevronDown } from 'lucide-react'

import { SectionHeader, sectionSpacing } from '@/components/dial/editorial'
import { SquiggleText, Tape } from '@/components/dial/marks'
import { OptionalImage } from '@/components/dial/optional-image'
import { SegmentedControl } from '@/components/dial/segmented-control'
import { listEnter, listStagger } from '@/lib/dial/motion'
import {
  NEWS_INK_VAR,
  TYPE_INK,
  TYPE_LABELS,
  formatFull,
  formatInYear,
  getYear,
  isUpcoming,
  type NewsEntry,
  type NewsType,
} from '@/lib/dial/news'
import { cn } from '@/lib/utils'

// Re-exported for existing importers.
export type { NewsEntry, NewsType }

function SourceLink({ entry }: { entry: NewsEntry }) {
  if (!entry.url) return null
  return (
    <a
      href={entry.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Source for ${entry.title} (opens in a new tab)`}
      className="ink-link group inline-flex items-center gap-1 text-sm text-muted-foreground"
    >
      Source
      <ArrowUpRight aria-hidden className="arrow-out size-3.5" />
    </a>
  )
}

const FILTERS: { value: NewsType | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'academic', label: TYPE_LABELS.academic },
  { value: 'event', label: TYPE_LABELS.event },
  { value: 'community', label: TYPE_LABELS.community },
]

/**
 * Compact Timeline: sticky year index on the left, scannable rows with ink
 * category dots and photo thumbnails on the right, expanding inline to show
 * the full note and taped photograph without sending readers to a duplicate
 * entry sheet.
 */
export function NewsFeed({ entries }: { entries: NewsEntry[] }) {
  const [activeType, setActiveType] = useState<NewsType | 'all'>('all')

  const upcoming = useMemo(
    () =>
      entries
        .filter((e) => isUpcoming(e.date))
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
    [entries],
  )

  const past = useMemo(
    () =>
      entries
        .filter((e) => !isUpcoming(e.date))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [entries],
  )

  const archive = useMemo(
    () => past.filter((e) => activeType === 'all' || e.type === activeType),
    [past, activeType],
  )

  const [openSlug, setOpenSlug] = useState<string | null>(past[0]?.slug ?? null)
  const byYear = useMemo(() => [...Map.groupBy(archive, (e) => getYear(e.date))], [archive])
  const typeCounts = useMemo(() => {
    const counts = new Map<NewsType, number>()
    for (const e of past) counts.set(e.type, (counts.get(e.type) ?? 0) + 1)
    return counts
  }, [past])

  return (
    <>
      {upcoming.length > 0 && (
        <section className={cn('container', sectionSpacing, 'pt-0 md:pt-0')}>
          <SectionHeader title="Coming up" className="mb-6" />
          <ul className="grid gap-x-8 md:grid-cols-2">
            {upcoming.map((entry) => (
              <li key={entry.slug} className="border-t border-border py-6">
                <p className="text-brand text-sm">
                  {formatFull(entry.date, entry.datePrecision)} · {TYPE_LABELS[entry.type]}
                </p>
                <h3 className="font-display mt-2 text-2xl leading-snug text-balance">
                  <Link href={`/news/${entry.slug}`} className="group block w-fit">
                    <SquiggleText>{entry.title}</SquiggleText>
                  </Link>
                </h3>
                <p className="mt-2 mb-4 text-pretty text-muted-foreground">{entry.description}</p>
                <SourceLink entry={entry} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={cn('container', sectionSpacing, upcoming.length === 0 && 'pt-0 md:pt-0')}>
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8">
          <SegmentedControl<NewsType | 'all'>
            label="Filter by type"
            options={FILTERS.map((f) => ({
              ...f,
              count: f.value === 'all' ? past.length : (typeCounts.get(f.value) ?? 0),
            }))}
            value={activeType}
            onChange={setActiveType}
          />
          <p aria-live="polite" className="sr-only">
            Showing {archive.length} {archive.length === 1 ? 'item' : 'items'}
            {activeType !== 'all' ? ` in ${TYPE_LABELS[activeType]}` : ''}
          </p>
        </div>

        <div className="space-y-12">
          {byYear.map(([year, yearEntries], yearIndex) => (
            <div
              key={year}
              className={cn('grid gap-x-8 md:grid-cols-[7rem_minmax(0,1fr)]', listEnter)}
            >
              <h2 className="font-display pt-3 text-3xl tabular-nums md:sticky md:top-24 md:h-fit">
                {year}
              </h2>
              <ol
                className={cn(
                  'divide-y divide-border border-y border-border',
                  yearIndex >= 2 && 'defer-list',
                )}
              >
                {yearEntries.map((entry, i) => {
                  const open = openSlug === entry.slug
                  const panelId = `news-panel-${entry.slug}`
                  return (
                    <li key={entry.slug} className={cn('py-4', listEnter)} style={listStagger(i)}>
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-controls={panelId}
                        onClick={() => setOpenSlug(open ? null : entry.slug)}
                        style={{ '--margin-ink': NEWS_INK_VAR[entry.type] } as React.CSSProperties}
                        className="group relative grid w-full cursor-pointer grid-cols-[6.5rem_minmax(0,1fr)_auto] items-center gap-4 text-left"
                      >
                        <span aria-hidden className="margin-rule inset-y-0.5 -left-3 md:-left-4" />
                        <span className="flex items-center gap-2 text-sm text-muted-foreground tabular-nums">
                          <span
                            aria-hidden
                            className={cn(
                              'size-1.5 shrink-0 rounded-full bg-current',
                              TYPE_INK[entry.type],
                            )}
                          />
                          <span className="sr-only">{TYPE_LABELS[entry.type]}, </span>
                          <time dateTime={entry.date}>
                            {formatInYear(entry.date, entry.datePrecision)}
                          </time>
                        </span>
                        <span className="font-display text-xl leading-snug text-balance md:text-2xl">
                          {entry.title}
                        </span>
                        <div className="flex items-center gap-3">
                          {entry.photo && !open && (
                            <OptionalImage
                              src={entry.photo}
                              alt=""
                              sizes={56}
                              width={56}
                              height={40}
                              frameClassName="hidden h-10 w-14 shrink-0 rounded-xs sm:block"
                              className="h-full w-full object-cover"
                            />
                          )}
                          <ChevronDown
                            aria-hidden
                            className={cn(
                              'ease-snappy size-4 text-muted-foreground transition-[transform,color] duration-200 group-hover:text-foreground motion-reduce:transition-none',
                              open && 'rotate-180 text-foreground',
                            )}
                          />
                        </div>
                      </button>

                      {open && (
                        <div
                          id={panelId}
                          className="mt-5 grid gap-6 sm:pl-[7.5rem] lg:grid-cols-[minmax(0,1fr)_20rem]"
                        >
                          <div className="max-w-prose">
                            <p className="leading-relaxed text-pretty text-muted-foreground">
                              {entry.description}
                            </p>
                            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
                              <SourceLink entry={entry} />
                              <Link
                                href={`/news/${entry.slug}`}
                                className="ink-link text-xs text-muted-foreground"
                              >
                                Permalink
                              </Link>
                            </div>
                          </div>
                          {entry.photo && (
                            <div className="relative pt-2">
                              <OptionalImage
                                src={entry.photo}
                                alt={entry.photoAlt ?? entry.title}
                                width={entry.photoWidth}
                                height={entry.photoHeight}
                                overlay={<Tape />}
                                frameClassName="sticker-alt rounded-sm shadow-[0_12px_28px_-20px_rgba(0,0,0,0.6)]"
                                sizes="(max-width: 767px) 85vw, 20rem"
                                className={entry.photoHeight ? 'h-auto' : 'aspect-video'}
                                aspectRatio={
                                  entry.photoWidth && entry.photoHeight
                                    ? entry.photoWidth / entry.photoHeight
                                    : undefined
                                }
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </li>
                  )
                })}
              </ol>
            </div>
          ))}
        </div>

        {archive.length === 0 && (
          <p className="mt-12 text-muted-foreground">Nothing recorded for this type yet.</p>
        )}
      </section>
    </>
  )
}
