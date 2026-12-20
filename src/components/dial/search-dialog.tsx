'use client'

import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { Command } from 'cmdk'
import { Search, X } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'

import { InitialTile } from '@/components/dial/initial-tile'
import { FactMark, RegistrationMark } from '@/components/dial/marks'
import { Stamp } from '@/components/dial/stamp'
import { ThemeGlyph, themeInkVar } from '@/components/dial/theme-marks'
import { Dialog, DialogClose, DialogPortal, DialogTitle } from '@/components/dial/ui/dialog'
import { NEWS_INK_VAR } from '@/lib/dial/news'
import { indexRecords, searchIndex, type Indexed, type SearchRecord } from '@/lib/dial/search'

// ── What can be found ──────────────────────────────────────────────────────

interface Page {
  kind: 'page'
  title: string
  href: string
  /** The `FactMark` on its stamp; without one it takes the registration mark. */
  mark?: string
  terms?: string
}

type Result = Page | SearchRecord
type Kind = Result['kind']

const PAGES: Page[] = [
  { kind: 'page', title: 'Home', href: '/' },
  { kind: 'page', title: 'Research', href: '/research', mark: 'Ongoing', terms: 'themes topics' },
  { kind: 'page', title: 'Projects', href: '/projects', mark: 'Projects' },
  {
    kind: 'page',
    title: 'Publications',
    href: '/publications',
    mark: 'Publications',
    terms: 'papers',
  },
  { kind: 'page', title: 'Awards', href: '/awards', mark: 'Awards' },
  { kind: 'page', title: 'People', href: '/people', mark: 'People', terms: 'team members alumni' },
  {
    kind: 'page',
    title: 'About the lab',
    href: '/about',
    mark: 'Founded',
    terms: 'history funders',
  },
  { kind: 'page', title: 'News', href: '/news', mark: 'Years of research' },
  { kind: 'page', title: 'Join the lab', href: '/join-us', mark: 'Alumni placed', terms: 'apply' },
  { kind: 'page', title: 'Contact', href: '/contact', terms: 'email address' },
  {
    kind: 'page',
    title: 'Design system and guidelines',
    href: '/design-system',
    terms: 'brand logo',
  },
]

/** Group headings, in the order groups print when they match equally well. */
const GROUPS: [Kind, string][] = [
  ['page', 'Pages'],
  ['theme', 'Research themes'],
  ['person', 'People'],
  ['project', 'Projects'],
  ['publication', 'Publications'],
  ['award', 'Awards'],
  ['news', 'News'],
]

/** Shown per group. Its heading counts the rest. */
const GROUP_LIMIT = 8

const pageIndex = indexRecords<Result>(PAGES)

// One fetch per visit, shared by every opening. A failed one is forgotten, so
// opening search again retries.
let records: Promise<Indexed<Result>[]> | undefined
const loadRecords = () =>
  (records ??= fetch('/search-index.json')
    .then(async (response) => {
      if (!response.ok) throw new Error(`Search index: ${response.status}`)
      return indexRecords<Result>((await response.json()) as SearchRecord[])
    })
    .catch((error: unknown) => {
      records = undefined
      throw error
    }))

interface Group {
  kind: Kind
  heading: string
  shown: Result[]
  total: number
}

/** Before anything is typed, the pages and themes: the site's own contents. */
function groupResults(index: Indexed<Result>[], query: string): Group[] {
  const found = query.trim()
    ? searchIndex(index, query)
    : index
        .filter(({ record }) => record.kind === 'page' || record.kind === 'theme')
        .map(({ record }) => ({ record, rank: 0 }))
  const limit = query.trim() ? GROUP_LIMIT : Infinity

  return GROUPS.flatMap(([kind, heading]) => {
    const matches = found.filter(({ record }) => record.kind === kind)
    if (matches.length === 0) return []
    return {
      kind,
      heading,
      shown: matches.slice(0, limit).map(({ record }) => record),
      total: matches.length,
      // Matches arrive best first, so a group ranks by its first.
      rank: matches[0].rank,
    }
  }).sort((a, b) => a.rank - b.rank)
}

// ── Drawing a result ───────────────────────────────────────────────────────

/** Every result has a mark: a face for a person, a stamp for everything else. */
function ResultMark({ result, here }: { result: Result; here: boolean }) {
  if (result.kind === 'person')
    return <InitialTile name={result.title} seed={result.seed} photo={result.photo} />

  const stamp = (ink: string, mark: ReactNode) => (
    <Stamp ink={ink} cancelled={here}>
      <span style={{ color: ink }}>{mark}</span>
    </Stamp>
  )
  const fact = (name: string) => <FactMark label={name} className="size-6.5 text-current" />
  const themeInk = 'theme' in result && result.theme ? themeInkVar(result.theme) : 'var(--ink)'

  switch (result.kind) {
    case 'page':
      return stamp(
        'var(--ink)',
        result.mark ? fact(result.mark) : <RegistrationMark className="size-6.5" />,
      )
    case 'theme':
      return stamp(themeInk, <ThemeGlyph slug={result.theme ?? ''} className="size-6.5" />)
    case 'project':
      return stamp(themeInk, fact('Projects'))
    case 'publication':
      return stamp(themeInk, fact('Publications'))
    case 'award':
      return stamp('var(--ink)', fact('Awards'))
    case 'news':
      return stamp(NEWS_INK_VAR[result.newsType ?? 'academic'], fact('Years of research'))
  }
}

/**
 * The chosen line answers as a hovered link does (globals.css, "Hover
 * vocabulary"): a margin rule by its words and a lifted mark. cmdk moves the
 * choice with the pointer and the arrow keys alike, so there is only ever one.
 */
function ResultLine({
  result,
  value,
  onChoose,
}: {
  result: Result
  value: string
  onChoose: (href: string) => void
}) {
  const here = usePathname() === result.href
  const detail = result.kind === 'page' ? null : result.detail
  return (
    <Command.Item
      value={value}
      onSelect={() => onChoose(result.href)}
      className="group relative flex cursor-pointer scroll-my-2 items-center gap-3 border-b border-paper-line py-2 pl-3 select-none last:border-0"
    >
      <span
        aria-hidden
        className="bg-ink absolute inset-y-2 left-0 w-0.5 rounded-full opacity-0 group-data-[selected=true]:opacity-100"
      />
      <span className="mark-lift shrink-0">
        <ResultMark result={result} here={here} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-sm font-medium">{result.title}</span>
        {detail && <span className="block truncate text-sm text-muted-foreground">{detail}</span>}
      </span>
    </Command.Item>
  )
}

// ── The card ───────────────────────────────────────────────────────────────

/** Mounted while the dialog is open, so each opening starts with an empty line. */
function Palette({
  inputRef,
  onChoose,
}: {
  inputRef: RefObject<HTMLInputElement | null>
  onChoose: (href: string) => void
}) {
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(pageIndex)
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let current = true
    loadRecords().then(
      (loaded) => {
        if (!current) return
        setIndex([...pageIndex, ...loaded])
        setStatus('ready')
      },
      () => {
        if (current) setStatus('failed')
      },
    )
    return () => {
      current = false
    }
  }, [])

  const groups = groupResults(index, query)

  return (
    <Command label="Search the site" shouldFilter={false} vimBindings={false} loop>
      <div className="flex items-center gap-3 px-4 sm:px-6">
        <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        <Command.Input
          ref={inputRef}
          // Focus rests here the whole time, so the caret marks it, not the ring.
          data-focus-target
          value={query}
          onValueChange={(next) => {
            setQuery(next)
            listRef.current?.scrollTo({ top: 0 })
          }}
          placeholder="Search papers, people, projects…"
          // 16px on a phone, or iOS zooms the page in on focus.
          className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
        />
        <DialogClose
          aria-label="Close search"
          className="-mr-2 grid h-8 min-w-8 shrink-0 place-items-center rounded-lg text-muted-foreground outline-none hover:text-foreground"
        >
          {/* The key that closes it, where there is a keyboard to press it on. */}
          <kbd className="hidden rounded-sm border border-border px-1 py-0.5 font-sans text-xs leading-none pointer-fine:inline">
            Esc
          </kbd>
          <X className="size-4 pointer-fine:hidden" />
        </DialogClose>
      </div>
      <div className="mx-4 border-t-[1.5px] border-ink/55 sm:mx-6">
        <Command.List
          ref={listRef}
          label="Results"
          className="scroll-fade-y max-h-[min(30rem,calc(100dvh-10rem))] overflow-y-auto overscroll-contain pb-3 outline-none"
        >
          {status === 'ready' && (
            <Command.Empty className="py-10 text-center text-sm text-muted-foreground">
              Nothing matches “{query.trim()}”.
            </Command.Empty>
          )}
          {groups.map(({ kind, heading, shown, total }) => (
            <Command.Group
              key={kind}
              heading={
                <span className="flex items-baseline justify-between pt-4 pb-1 text-sm text-muted-foreground">
                  {heading}
                  {total > shown.length && (
                    <span className="tabular-nums">
                      {shown.length} of {total}
                    </span>
                  )}
                </span>
              }
            >
              {shown.map((result, i) => (
                // Two awards can share a title and a page, so the place in the
                // group is part of the key.
                <ResultLine
                  key={`${result.href} ${result.title} ${i}`}
                  value={`${kind} ${result.href} ${i}`}
                  result={result}
                  onChoose={onChoose}
                />
              ))}
            </Command.Group>
          ))}
          {status !== 'ready' && (
            <p role="status" className="py-4 text-center text-sm text-muted-foreground">
              {status === 'loading'
                ? 'Loading papers, people and projects…'
                : 'Only pages can be searched right now. Close search and open it again to retry.'}
            </p>
          )}
        </Command.List>
      </div>
    </Command>
  )
}

/** Opens at once, like the megamenu: a key pressed all day shouldn't wait on an animation. */
export function SearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)

  const choose = (href: string) => {
    onOpenChange(false)
    router.push(href)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/25 dark:bg-black/50" />
        <DialogPrimitive.Popup
          initialFocus={inputRef}
          className="fixed top-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 rounded-sm bg-card text-card-foreground shadow-[0_0_0_1px_var(--border),0_14px_30px_-14px_var(--print-shadow)] outline-none sm:top-[12dvh]"
        >
          <span aria-hidden className="tape top-0 right-10 -translate-y-1/2 rotate-2" />
          <DialogTitle className="sr-only">Search the site</DialogTitle>
          <Palette inputRef={inputRef} onChoose={choose} />
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  )
}
