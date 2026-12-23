'use client'

import { useState } from 'react'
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

  const uniqueCategories = [...new Set(awards.map((a) => a.category))] as AwardCategory[]

  const filtered = activeCategory ? awards.filter((a) => a.category === activeCategory) : awards

  const byYear = [...Map.groupBy(filtered, (award) => award.year)].sort(([a], [b]) => b - a)

  return (
    <section className={sectionSpacing}>
      <div className="container space-y-8">
        <div className="flex w-full items-baseline justify-between gap-4 border-t border-border pt-6">
          <h2 className={displaySectionTitle}>Every award</h2>
          <p className="text-sm text-muted-foreground tabular-nums">{yearRange}</p>
        </div>

        <SegmentedControl
          label="Filter by category"
          options={[
            { value: 'all', label: 'All' },
            ...uniqueCategories.map((cat) => ({ value: cat, label: categoryLabels[cat] })),
          ]}
          value={activeCategory ?? 'all'}
          onChange={(value) => setActiveCategory(value === 'all' ? null : (value as AwardCategory))}
        />

        <p aria-live="polite" className="sr-only">
          Showing {filtered.length} {filtered.length === 1 ? 'award' : 'awards'}
          {activeCategory ? ` in ${categoryLabels[activeCategory]}` : ''}
        </p>

        <table className="w-full border-collapse">
          <caption className="sr-only">DIAL awards grouped by year</caption>
          <thead>
            <tr className="h-10 border-b text-left text-sm text-muted-foreground">
              <th scope="col" className="hidden min-w-28 pr-4 font-normal lg:table-cell">
                Organization
              </th>
              <th scope="col" className="pr-4 font-normal">
                Award
              </th>
              <th scope="col" className="hidden pr-4 font-normal md:table-cell">
                Publication
              </th>
              <th scope="col" className="hidden text-right font-normal lg:table-cell">
                Category
              </th>
            </tr>
          </thead>
          {byYear.map(([year, yearAwards]) => (
            <tbody key={year}>
              <tr>
                <th
                  scope="colgroup"
                  colSpan={4}
                  className="border-b pt-8 pb-2 text-left font-mono text-xs font-normal text-muted-foreground tabular-nums"
                >
                  {year}
                </th>
              </tr>
              {yearAwards.map((award, i) => (
                <tr
                  key={`${year}-${award.title}-${award.organization}-${i}`}
                  className={cn('border-b', listEnter)}
                  style={listStagger(i)}
                >
                  {/* The awarding body is a stamp line in every layout - its own
                      column from lg, the kicker above the award below it -
                      never another grey caption next to the paper's title. */}
                  <td className="hidden py-5 pr-6 align-top lg:table-cell">
                    <AwardStamp organization={award.organization} className="pt-1.5" />
                  </td>
                  <td className="font-display py-5 pr-6 align-top text-lg leading-snug text-foreground lg:text-xl">
                    <AwardStamp
                      organization={award.organization}
                      category={categoryLabels[award.category]}
                      className="mb-2 lg:hidden"
                    />
                    {award.title}
                    {award.linkedPublication && (
                      <span className="mt-2 block font-sans text-sm text-pretty text-muted-foreground md:hidden">
                        <AwardedPaper award={award} />
                      </span>
                    )}
                  </td>
                  <td className="hidden py-5 pr-6 align-top text-sm text-pretty text-muted-foreground md:table-cell">
                    {award.linkedPublication ? <AwardedPaper award={award} /> : '-'}
                  </td>
                  <td className="hidden py-5 text-right align-top text-sm whitespace-nowrap text-muted-foreground lg:table-cell">
                    {categoryLabels[award.category]}
                  </td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </section>
  )
}
