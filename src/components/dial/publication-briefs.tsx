import Link from 'next/link'

import { RosetteMark } from '@/components/dial/marks'

export interface PublicationBrief {
  id: string
  title: string
  venue: string | null
  year: number
  award: string | null
}

/**
 * Home's papers: title, venue, year and award, and nothing else. The authors,
 * the links out and Cite are on the paper's own page and in the full list.
 */
export const PublicationBriefs = ({ publications }: { publications: PublicationBrief[] }) => (
  <ul className="divide-y divide-border border-y border-border">
    {publications.map((pub) => (
      <li key={pub.id} className="@container">
        <div className="group pub-row">
          <span aria-hidden className="pub-row-rule" />
          {/* One line above the title; in the margin, where there is one, the
              year goes under the venue. */}
          <p className="flex gap-x-2 pb-2 text-sm text-muted-foreground @2xl:flex-col @2xl:pt-1 @2xl:pb-0">
            {pub.venue && <span>{pub.venue}</span>}
            <span>{pub.year}</span>
          </p>
          <div>
            <Link
              href={`/publications/${pub.id}`}
              className="pub-row-link font-display block max-w-4xl text-xl leading-snug text-pretty"
            >
              {pub.title}
            </Link>
            {pub.award && (
              <p className="text-ink mt-2 flex items-center gap-1.5 text-sm">
                <RosetteMark className="size-4" />
                {pub.award}
              </p>
            )}
          </div>
        </div>
      </li>
    ))}
  </ul>
)
