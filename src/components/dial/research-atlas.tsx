'use client'

import { useId, useState } from 'react'
import Link from 'next/link'

import { TextLink } from '@/components/dial/editorial'
import { ThemeGlyph, themeInkVar, themeTextInk } from '@/components/dial/theme-marks'
import { cn } from '@/lib/utils'

export interface ResearchAtlasItem {
  slug: string
  title: string
  plainly: string
  projectCount: number
  publicationCount: number
  projects: { slug: string; title: string; ongoing: boolean }[]
  topPubs: { id: string; title: string; venue: string | null; year: number }[]
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/**
 * Interactive master-detail index for DIAL's nine Research Themes. Selecting
 * or hovering a theme updates the specimen plate beside it with its flagship
 * projects and latest papers, letting concrete work explain each theme.
 */
export function ResearchAtlas({ themes }: { themes: ResearchAtlasItem[] }) {
  const [selectedSlug, setSelectedSlug] = useState(themes[0]?.slug ?? '')
  const baseId = useId()
  const active = themes.find((t) => t.slug === selectedSlug) ?? themes[0]
  const activeIndex = active ? themes.findIndex((t) => t.slug === active.slug) : -1

  const onTabListKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    if (themes.length === 0) return
    const last = themes.length - 1
    const next =
      event.key === 'ArrowDown' || event.key === 'ArrowRight'
        ? activeIndex >= last
          ? 0
          : activeIndex + 1
        : event.key === 'ArrowUp' || event.key === 'ArrowLeft'
          ? activeIndex <= 0
            ? last
            : activeIndex - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : null
    if (next === null) return
    event.preventDefault()
    setSelectedSlug(themes[next].slug)
    const tabs = event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')
    tabs[next]?.focus()
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[23rem_minmax(0,1fr)] lg:gap-14">
      <ul
        className="divide-y divide-border border-y border-border"
        role="tablist"
        aria-label="Research themes"
        aria-orientation="vertical"
        onKeyDown={onTabListKeyDown}
      >
        {themes.map((t) => {
          const isSelected = t.slug === active?.slug
          const tabId = `${baseId}-tab-${t.slug}`
          const panelId = `${baseId}-panel`
          return (
            <li key={t.slug} role="presentation">
              <button
                id={tabId}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={panelId}
                tabIndex={isSelected ? 0 : -1}
                onMouseEnter={() => setSelectedSlug(t.slug)}
                onClick={() => setSelectedSlug(t.slug)}
                style={
                  {
                    '--header-ink': themeInkVar(t.slug),
                    '--margin-ink': themeInkVar(t.slug),
                  } as React.CSSProperties
                }
                className={cn(
                  'ease-snappy group relative flex w-full cursor-pointer items-center gap-3.5 py-3.5 pl-3 text-left transition-colors duration-150',
                  isSelected ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <span aria-hidden className="margin-rule inset-y-2 left-0" />
                <span className="mark-lift shrink-0">
                  <ThemeGlyph slug={t.slug} className="size-9" />
                </span>
                <span className="font-display min-w-0 flex-1 truncate text-xl">{t.title}</span>
                <span className="font-mono text-xs tabular-nums opacity-65">{t.projectCount}</span>
              </button>
            </li>
          )
        })}
      </ul>

      {active && (
        <div
          id={`${baseId}-panel`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${active.slug}`}
          style={{ '--header-ink': themeInkVar(active.slug) } as React.CSSProperties}
          className="relative flex flex-col justify-between overflow-hidden rounded-sm border border-border bg-card p-6 shadow-[0_1px_0_0_var(--paper-line),0_18px_40px_-28px_rgba(0,0,0,0.45)] md:p-10"
        >
          <span aria-hidden className="ink-rule absolute inset-x-0 top-0 h-[2px]" />
          <div>
            <div className="flex items-start justify-between gap-4">
              <ThemeGlyph slug={active.slug} className="size-16 md:size-20" />
              <TextLink href={`/research/${active.slug}`} className="font-medium">
                Explore theme
              </TextLink>
            </div>

            <h2
              className={cn(
                'font-display mt-6 text-3xl leading-tight md:text-4xl',
                themeTextInk(active.slug),
              )}
            >
              {active.title}
            </h2>
            {active.plainly && (
              <p className="mt-3 max-w-prose text-base text-pretty text-muted-foreground md:text-lg">
                {active.plainly}
              </p>
            )}

            {active.projects.length > 0 && (
              <ul className="mt-7 flex flex-wrap gap-2 border-t border-border pt-5">
                {active.projects.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/projects/${p.slug}`}
                      style={{ '--chip-ink': themeInkVar(active.slug) } as React.CSSProperties}
                      className="riso-chip inline-flex items-center gap-2 rounded-full bg-secondary px-3.5 py-1.5 text-sm text-secondary-foreground"
                    >
                      {p.ongoing && <span className="bg-brand size-1.5 rounded-full" />}
                      <span className="chip-label">{p.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {active.topPubs.length > 0 && (
              <ul className="mt-7 divide-y divide-border border-t border-border">
                {active.topPubs.map((pub) => (
                  <li key={pub.id}>
                    <Link
                      href={`/publications/${pub.id}`}
                      style={{ '--margin-ink': themeInkVar(active.slug) } as React.CSSProperties}
                      className="group relative flex items-baseline justify-between gap-4 py-3 pl-3 text-sm"
                    >
                      <span aria-hidden className="margin-rule inset-y-2.5 left-0" />
                      <span className="font-display min-w-0 truncate text-base text-foreground">
                        {pub.title}
                      </span>
                      <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                        {[pub.venue, pub.year].filter(Boolean).join(' · ')}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-8 flex items-center gap-6 border-t border-border pt-4 text-xs text-muted-foreground tabular-nums">
            <span>{plural(active.projectCount, 'project')}</span>
            <span>{plural(active.publicationCount, 'publication')}</span>
          </div>
        </div>
      )}
    </div>
  )
}
