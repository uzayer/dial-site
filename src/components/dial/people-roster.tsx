'use client'

import { useDeferredValue, useMemo, useState } from 'react'
import Link from 'next/link'
import { SearchIcon, X } from 'lucide-react'

import type { Alumni } from '@/components/dial/alumni-grid'
import { InitialTile } from '@/components/dial/initial-tile'
import { EmptySketch, SquiggleText } from '@/components/dial/marks'
import type { TeamMember } from '@/components/dial/team5-9'
import { listEnter, listStagger } from '@/lib/dial/motion'
import { displaySectionTitle } from '@/lib/dial/typography'
import { cn } from '@/lib/utils'

export interface RosterGroup {
  title: string
  members: TeamMember[]
  /** Kept optional for backwards compatibility with callers. */
  initialCount?: number
}

export interface AlumniGroup {
  title: string
  people: Alumni[]
}

const matchesMember = (m: TeamMember, q: string) =>
  m.name.toLowerCase().includes(q) ||
  m.title.toLowerCase().includes(q) ||
  m.affiliation.toLowerCase().includes(q)

const matchesAlumni = (a: Alumni, q: string) =>
  a.name.toLowerCase().includes(q) ||
  (a.currentPosition ?? '').toLowerCase().includes(q) ||
  String(a.alumniYear ?? '').includes(q)

/** Someone can be in two sections, as an alum who still collaborates is. Count them once. */
const countPeople = (groups: RosterGroup[], alumni: AlumniGroup[], former: TeamMember[]) =>
  new Set(
    [...groups.flatMap((g) => g.members), ...alumni.flatMap((g) => g.people), ...former].map(
      (p) => p.slug ?? p.name,
    ),
  ).size

/**
 * Margin-Indexed People & Alumni roster: unified search across every separated
 * team section and alumni, with each section's title pinned in the left margin
 * beside a 2-column member grid (and headerless destination rows for alumni).
 */
export function PeopleRoster({
  title,
  groups,
  alumniGroups = [],
  formerResearchers = [],
  className,
}: {
  title: string
  groups: RosterGroup[]
  alumniGroups?: AlumniGroup[]
  /** People who have left with no next step on record, listed after alumni. */
  formerResearchers?: TeamMember[]
  className?: string
}) {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const q = deferredQuery.toLowerCase().trim()

  const visibleGroups = useMemo(
    () =>
      groups
        .map((g) => ({
          ...g,
          members: q ? g.members.filter((m) => matchesMember(m, q)) : g.members,
        }))
        .filter((g) => g.members.length > 0),
    [groups, q],
  )

  const visibleAlumni = useMemo(
    () =>
      alumniGroups
        .map((g) => ({
          ...g,
          people: g.people
            .filter((a) => !q || matchesAlumni(a, q))
            .toSorted((a, b) => (b.alumniYear ?? 0) - (a.alumniYear ?? 0)),
        }))
        .filter((g) => g.people.length > 0),
    [alumniGroups, q],
  )

  const visibleFormer = useMemo(
    () => (q ? formerResearchers.filter((m) => matchesMember(m, q)) : formerResearchers),
    [formerResearchers, q],
  )

  const total = useMemo(
    () => countPeople(groups, alumniGroups, formerResearchers),
    [groups, alumniGroups, formerResearchers],
  )
  const found = countPeople(visibleGroups, visibleAlumni, visibleFormer)

  return (
    <div className={className}>
      <div data-reveal className="relative pt-6">
        <span aria-hidden className="reveal-rule absolute inset-x-0 top-0 h-px bg-border" />
        <div className="reveal-item flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-8">
          <h2 className={cn(displaySectionTitle, 'text-balance')}>{title}</h2>
          <search aria-label="Filter people and alumni" className="relative w-full md:max-w-sm">
            <SearchIcon
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-0 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              aria-label="Search people and alumni"
              placeholder="Search name, role, institution, alumni…"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full border-b border-input bg-transparent py-2 pr-8 pl-6 text-base transition-colors duration-150 placeholder:text-muted-foreground focus:border-foreground focus:outline-none md:text-sm [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-0 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:text-foreground"
              >
                <X aria-hidden className="size-3.5" />
              </button>
            )}
          </search>
        </div>
      </div>

      <p role="status" className="mt-4 text-sm text-muted-foreground tabular-nums empty:hidden">
        {q && `${found} of ${total} people`}
      </p>

      {found === 0 && (
        <div className="mt-10 flex flex-col items-start gap-4 text-muted-foreground">
          <EmptySketch />
          <p>No one matches &ldquo;{deferredQuery}&rdquo;.</p>
        </div>
      )}

      <div className="mt-12 space-y-16">
        {visibleGroups.map((group, groupIndex) => (
          <RosterSection key={group.title} group={group} animate={!q} defer={groupIndex >= 2} />
        ))}

        {visibleAlumni.map((group, groupIndex) => (
          <section
            key={group.title}
            id={groupIndex === 0 ? 'alumni' : undefined}
            className="grid scroll-mt-24 gap-x-12 gap-y-4 lg:grid-cols-[15rem_minmax(0,1fr)]"
          >
            <div className="lg:sticky lg:top-24 lg:self-start lg:pt-4">
              <h3 className="font-display text-2xl leading-snug">{group.title}</h3>
              <p className="mt-1 font-mono text-xs text-muted-foreground tabular-nums">
                {group.people.length}
              </p>
            </div>
            <ol className="defer-list divide-y divide-border border-y border-border">
              {group.people.map((person) => (
                <li
                  key={person.slug ?? person.name}
                  className="grid items-center gap-x-6 gap-y-1.5 py-4 md:grid-cols-[4rem_18rem_minmax(0,1fr)]"
                >
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    {person.alumniYear ?? ''}
                  </span>
                  <span className="flex items-center gap-3">
                    {person.slug ? (
                      <Link
                        href={`/people/${person.slug}`}
                        className="group flex items-center gap-3"
                      >
                        <InitialTile
                          name={person.name}
                          seed={person.slug}
                          photo={person.photo}
                          className="mark-lift size-8 text-base"
                        />
                        <SquiggleText className="font-display text-lg">{person.name}</SquiggleText>
                      </Link>
                    ) : (
                      <>
                        <InitialTile
                          name={person.name}
                          seed={person.slug}
                          photo={person.photo}
                          className="size-8 text-base"
                        />
                        <span className="font-display text-lg">{person.name}</span>
                      </>
                    )}
                  </span>
                  <span className="text-sm text-pretty text-muted-foreground">
                    {person.currentPosition ?? ''}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        ))}

        {visibleFormer.length > 0 && (
          <RosterSection
            group={{ title: 'Former Researchers', members: visibleFormer }}
            animate={!q}
            defer
          />
        )}
      </div>
    </div>
  )
}

/** A section's title and count in the left margin, beside its members. */
function RosterSection({
  group,
  animate,
  defer,
}: {
  group: RosterGroup
  animate: boolean
  defer: boolean
}) {
  return (
    <section className="grid gap-x-12 gap-y-4 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <div className="lg:sticky lg:top-24 lg:self-start lg:pt-4">
        <h3 className="font-display text-2xl leading-snug">{group.title}</h3>
        <p className="mt-1 font-mono text-xs text-muted-foreground tabular-nums">
          {group.members.length}
        </p>
      </div>
      <ul className={cn('grid gap-x-8 sm:grid-cols-2', defer && 'defer-list')}>
        {group.members.map((m, i) => (
          <li
            key={m.slug}
            className={cn('border-t border-border', animate && listEnter)}
            style={animate ? listStagger(i) : undefined}
          >
            <RosterEntry member={m} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function RosterEntry({ member }: { member: TeamMember }) {
  const affiliation = member.title?.includes(member.affiliation) ? '' : member.affiliation
  return (
    <div className="group ease-snappy relative flex h-full gap-4 py-5 transition-[scale] duration-150 has-[.roster-name:active]:scale-[0.99] motion-reduce:has-[.roster-name:active]:scale-100">
      <InitialTile
        name={member.name}
        seed={member.slug}
        photo={member.photo}
        className="mark-lift mt-1"
      />
      <div className="flex min-w-0 flex-col gap-1">
        <Link href={`/people/${member.slug}`} className="roster-name">
          <SquiggleText>{member.name}</SquiggleText>
        </Link>
        {member.title && member.title !== member.affiliation && (
          <p className="line-clamp-2 text-sm text-pretty text-muted-foreground">{member.title}</p>
        )}
        {affiliation && <p className="text-xs text-muted-foreground">{affiliation}</p>}
        {(member.scholar || member.site) && (
          <p className="relative mt-1 flex gap-3 text-xs">
            {member.scholar && (
              <a
                href={member.scholar}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} on Google Scholar (opens in a new tab)`}
                className="ink-link text-muted-foreground"
              >
                Scholar
              </a>
            )}
            {member.site && (
              <a
                href={member.site}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name}'s website (opens in a new tab)`}
                className="ink-link text-muted-foreground"
              >
                Website
              </a>
            )}
          </p>
        )}
      </div>
    </div>
  )
}
