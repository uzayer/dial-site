import { sectionSpacing } from '@/components/dial/editorial'
import { PageHeader } from '@/components/dial/page-header'
import { ScrollRuler } from '@/components/dial/scroll-ruler'
import { SnapshotStrip } from '@/components/dial/snapshot'
import { AwardStamp } from '@/components/dial/award-stamp'
import { AwardedPaper, AwardsFilterTable, type Award } from '@/components/dial/awards-filter-table'
import { cn } from '@/lib/utils'
import { getDial } from '@/lib/dial/data/get'

export const metadata = {
  title: 'Awards',
  description:
    'Awards and recognition for the Design Inclusion and Access Lab at North South University.',
}

export default async function AwardsPage() {
  const { labAwards, toAwardRow, yearRange, snapshots } = await getDial()
  // Lab-scoped Awards only; personal Awards appear on the Team Member profile.
  const dialAwards: Award[] = labAwards()
    .map(toAwardRow)
    .sort((a, b) => b.year - a.year)

  const featuredAwards = dialAwards.filter((a) => a.isFeatured)
  const archiveAwards = dialAwards.filter((a) => !a.isFeatured)
  const bestPaperCount = dialAwards.filter((a) => a.category === 'best-paper').length
  const range = yearRange(dialAwards.map((a) => a.year))
  const minYear = range?.min
  const maxYear = range?.max

  return (
    <>
      <PageHeader
        art="signal"
        title="Awards"
        facts={[
          { value: String(dialAwards.length), label: 'Awards' },
          { value: String(bestPaperCount), label: 'Best paper' },
          ...(minYear ? [{ value: String(minYear), label: 'Since' }] : []),
        ]}
      />

      <ScrollRuler />

      {/* Featured highlight ribbon — not repeated in the archive below. */}
      {featuredAwards.length > 0 && (
        <section className={cn('container', sectionSpacing, 'pt-0 md:pt-0')}>
          <ol className="grid gap-px border-y border-ink/40 bg-border md:grid-cols-3">
            {featuredAwards.map((award, i) => (
              <li
                key={`${award.title}-${award.year}-${i}`}
                className="flex flex-col justify-between bg-background p-6 md:p-7"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <AwardStamp organization={award.organization} />
                    <span className="border-ink/40 font-display text-ink inline-grid size-11 shrink-0 place-items-center rounded-full border text-sm tabular-nums">
                      {award.year}
                    </span>
                  </div>
                  <h2 className="font-display mt-4 text-2xl leading-snug text-balance">
                    {award.title}
                  </h2>
                  {award.linkedPublication && (
                    <p className="mt-2.5 border-l-2 border-border pl-3 text-sm text-pretty text-muted-foreground">
                      <span className="sr-only">For the paper </span>
                      <AwardedPaper award={award} />
                    </p>
                  )}
                </div>
                {award.recipients.length > 0 && (
                  <p className="mt-5 text-xs text-muted-foreground">
                    {award.recipients.join(', ')}
                    {award.externalRecipients && <> · {award.externalRecipients}</>}
                  </p>
                )}
              </li>
            ))}
          </ol>
          <SnapshotStrip photos={snapshots('comsnets-2019', 'hcixb-2018')} className="mt-10" />
        </section>
      )}

      {/* Remaining awards in a headerless chronological archive with category filter */}
      {archiveAwards.length > 0 && (
        <AwardsFilterTable
          awards={archiveAwards}
          yearRange={minYear ? `${minYear}–${maxYear}` : '-'}
        />
      )}
    </>
  )
}
