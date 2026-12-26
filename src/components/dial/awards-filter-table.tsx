'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'

import { AwardStamp } from '@/components/dial/award-stamp'
import { sectionSpacing } from '@/components/dial/editorial'
import { SegmentedControl } from '@/components/dial/segmented-control'
import { listEnter, listStagger } from '@/lib/dial/motion'
import { displaySectionTitle } from '@/lib/dial/typography'
import { cn } from '@/lib/utils'

export type AwardCategory =
  | 'best-paper'
  | 'best-poster'
  | 'honorable-mention'
  | 'impact'
  | 'research-grant'
  | 'fellowship'
  | 'recognition'
  | 'competition'
  | 'scholarship'
  | 'other'

export interface Award {
  title: string
  year: number
  category: AwardCategory
  organization: string
  linkedPublication?: string
  /** The paper's page, when it is in the record. */
  linkedPublicationHref?: string
  recipients: string[]
  externalRecipients?: string
  isFeatured?: boolean
}

export const categoryLabels: Record<AwardCategory, string> = {
  'best-paper': 'Best Paper',
  'best-poster': 'Best Poster',
  'honorable-mention': 'Honorable Mention',
  impact: 'Impact Award',
  'research-grant': 'Research Grant',
  fellowship: 'Fellowship',
  recognition: 'Recognition',
  competition: 'Competition',
  scholarship: 'Scholarship',
  other: 'Other',
}

/**
 * The paper an award was given for, linked to its page when it has one. No
 * quotation marks round it: several titles open with a quotation of their own.
 */
export function AwardedPaper({ award }: { award: Award }) {
  if (!award.linkedPublicationHref) return award.linkedPublication
  return (
    <Link
      href={award.linkedPublicationHref}
      className="underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-current"
    >
      {award.linkedPublication}
    </Link>
  )
}

interface AwardsFilterTableProps {
  awards: Award[]
  yearRange: string
}

export function AwardsFilterTable({ awards, yearRange }: AwardsFilterTableProps) {
  const [activeCategory, setActiveCategory] = useState<AwardCategory | null>(null)

  const categoryCounts = useMemo(() => {
    const counts = new Map<AwardCategory, number>()
    for (const a of awards) counts.set(a.category, (counts.get(a.category) ?? 0) + 1)
    return counts
  }, [awards])
  const uniqueCategories = useMemo(() => [...categoryCounts.keys()], [categoryCounts])
  const filtered = useMemo(
    () => (activeCategory ? awards.filter((a) => a.category === activeCategory) : awards),
    [awards, activeCategory],
  )
  const byYear = useMemo(
    () => [...Map.groupBy(filtered, (award) => award.year)].sort(([a], [b]) => b - a),
    [filtered],
  )

  return (
    <section className={cn(sectionSpacing, 'pt-0 md:pt-0')}>
      <div className="container space-y-8">
        <div className="flex flex-col gap-4 border-t border-border pt-6 md:flex-row md:items-end md:justify-between">
          <div className="flex items-baseline gap-3">
            <h2 className={displaySectionTitle}>Archive</h2>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {yearRange}
            </span>
          </div>

          {uniqueCategories.length > 1 && (
            <SegmentedControl
              label="Filter by category"
              options={[
                { value: 'all', label: 'All', count: awards.length },
                ...uniqueCategories.map((cat) => ({
                  value: cat,
                  label: categoryLabels[cat],
                  count: categoryCounts.get(cat) ?? 0,
                })),
              ]}
              value={activeCategory ?? 'all'}
              onChange={(value) =>
                setActiveCategory(value === 'all' ? null : (value as AwardCategory))
              }
            />
          )}
        </div>

        <p aria-live="polite" className="sr-only">
          Showing {filtered.length} {filtered.length === 1 ? 'award' : 'awards'}
          {activeCategory ? ` in ${categoryLabels[activeCategory]}` : ''}
        </p>

        <div className="space-y-10">
          {byYear.map(([year, yearAwards], yearIndex) => (
            <div key={year} className="grid gap-x-8 md:grid-cols-[5.5rem_minmax(0,1fr)]">
              <h3 className="font-display pt-4 text-3xl text-muted-foreground tabular-nums md:sticky md:top-24 md:h-fit">
                {year}
              </h3>
              <ol
                className={cn(
                  'divide-y divide-border border-y border-border',
                  yearIndex >= 2 && 'defer-list',
                )}
              >
                {yearAwards.map((award, i) => (
                  <li
                    key={`${year}-${award.title}-${award.organization}-${i}`}
                    className={cn(
                      'grid items-baseline gap-x-6 gap-y-2 py-5 lg:grid-cols-[14rem_minmax(0,1fr)]',
                      listEnter,
                    )}
                    style={listStagger(i)}
                  >
                    <AwardStamp organization={award.organization} />
                    <div className="min-w-0">
                      <p className="font-display text-xl leading-snug text-foreground">
                        {award.title}
                      </p>
                      {award.linkedPublication && (
                        <p className="mt-1 text-sm text-pretty text-muted-foreground">
                          <AwardedPaper award={award} />
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
