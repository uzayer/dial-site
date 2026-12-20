'use client'

import { ArrowRight, Menu, Moon, Search, Sun, X } from 'lucide-react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'

import { DialLockup } from '@/components/dial/dial-logo'
import { FactMark, RegistrationMark, SquiggleUnderline } from '@/components/dial/marks'
import { Stamp } from '@/components/dial/stamp'
import { ThemeGlyph, themeInkVar } from '@/components/dial/theme-marks'
import { Button, buttonVariants } from '@/components/dial/ui/button'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/dial/ui/navigation-menu'
import { cn } from '@/lib/utils'

// ── Navigation data ────────────────────────────────────────────────────────
// Records arrive as a server-computed `nav` prop (see getNavData in
// src/lib/dial/data/views.ts), so this client component never imports the data
// module.

export interface NavData {
  /** `projects` is how many each Theme has. */
  researchThemes: { id: string; title: string; slug: string; projects: number }[]
  projectCount: number
  publicationCount: number
  awardCount: number
  /** Current members, without alumni. */
  teamCount: number
  since: number | null
  /** The newest News entry's date, already formatted. */
  latestNews: string | null
}

/** One line on a card. */
interface Entry {
  href: string
  title: string
  /** What is behind the link: a count, a date. */
  value?: string
  ink: string
  mark: ReactNode
}

type SectionKey = 'research' | 'projects' | 'publications' | 'people' | 'about'

interface Section {
  key: SectionKey
  label: string
  href: string
  /** What its big line says on a phone. */
  value?: string
  /** The card under its name. A section that is one page has none. */
  entries: Entry[]
}

const INK = 'var(--ink)'
const factMark = (fact: string) => <FactMark label={fact} className="size-6.5" />

// Every page sits under one name only, and the footer uses the same groups.
// Contact is the button on the bar, so it isn't repeated here.
const navSections = (nav: NavData): Section[] => {
  const publications = String(nav.publicationCount)
  const since = nav.since ? `since ${nav.since}` : undefined
  return [
    {
      key: 'research',
      label: 'Research',
      href: '/research',
      value: `${nav.researchThemes.length} themes`,
      entries: nav.researchThemes.map((theme) => ({
        href: `/research/${theme.slug}`,
        title: theme.title,
        value: String(theme.projects),
        ink: themeInkVar(theme.slug),
        mark: <ThemeGlyph slug={theme.slug} className="size-6.5" />,
      })),
    },
    {
      key: 'projects',
      label: 'Projects',
      href: '/projects',
      value: String(nav.projectCount),
      entries: [],
    },
    {
      key: 'publications',
      label: 'Publications',
      href: '/publications',
      value: publications,
      entries: [
        {
          href: '/publications',
          title: 'All publications',
          value: publications,
          ink: INK,
          mark: factMark('Publications'),
        },
        {
          href: '/awards',
          title: 'Awards',
          value: String(nav.awardCount),
          ink: INK,
          mark: factMark('Awards'),
        },
      ],
    },
    {
      key: 'people',
      label: 'People',
      href: '/people',
      value: String(nav.teamCount),
      entries: [],
    },
    {
      key: 'about',
      label: 'About',
      href: '/about',
      value: since,
      entries: [
        {
          href: '/about',
          title: 'About the lab',
          value: since,
          ink: INK,
          mark: factMark('Founded'),
        },
        {
          href: '/news',
          title: 'News',
          value: nav.latestNews ?? undefined,
          ink: INK,
          mark: factMark('Years of research'),
        },
        {
          href: '/join-us',
          title: 'Join the lab',
          value: 'no prerequisites',
          ink: INK,
          mark: factMark('Alumni placed'),
        },
        {
          href: '/design-system',
          title: 'Design system and guidelines',
          ink: INK,
          mark: <RegistrationMark className="size-6.5" />,
        },
      ],
    },
  ]
}

/** The section a path belongs to: its own page, or one listed on its card. */
const sectionOf = (sections: Section[], pathname: string) =>
  sections.find(({ href, entries }) =>
    [href, ...entries.map((entry) => entry.href)].some(
      (page) => pathname === page || pathname.startsWith(`${page}/`),
    ),
  )?.key

// ── The card ───────────────────────────────────────────────────────────────
// An index card: ruled lines, each with a small stamp at its start and a dotted
// line to what is behind it. Hover follows the site's rule (globals.css, "Hover
// vocabulary"): a line's words take the squiggle and its stamp lifts.

/**
 * The lines render twice: in the desktop popup, where Base UI's
 * NavigationMenu.Link joins the menu's keyboard handling, and in the phone
 * menu, which sits outside any NavigationMenu.List. There a
 * NavigationMenu.Link throws ("CompositeRootContext is missing"), so the phone
 * copy is a plain link.
 */
const InPhoneMenu = createContext(false)

const Dots = () => (
  <span aria-hidden className="min-w-3 flex-1 border-b-2 border-dotted border-foreground/25" />
)

/** `dense` leaves the value off, for the phone's two columns. */
const CardLine = ({ entry, dense }: { entry: Entry; dense?: boolean }) => {
  const phone = useContext(InPhoneMenu)
  const here = usePathname() === entry.href
  const className = cn(
    'group flex items-center gap-3 rounded-sm px-0 outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
    dense ? 'py-1.5' : 'py-2',
  )
  const line = (
    <>
      <span className="mark-lift shrink-0">
        <Stamp ink={entry.ink} cancelled={here}>
          {entry.mark}
        </Stamp>
      </span>
      <span className="flex min-w-0 flex-1 items-baseline gap-2">
        <span className={cn('relative text-sm font-medium', here && 'text-ink')}>
          {entry.title}
          <SquiggleUnderline />
        </span>
        {!dense && entry.value && (
          <>
            <Dots />
            <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
              {entry.value}
            </span>
          </>
        )}
      </span>
    </>
  )
  return (
    <li className="border-b border-paper-line last:border-0">
      {phone ? (
        <Link href={entry.href} aria-current={here ? 'page' : undefined} className={className}>
          {line}
        </Link>
      ) : (
        <NavigationMenuLink active={here} render={<Link href={entry.href} />} className={className}>
          {line}
        </NavigationMenuLink>
      )}
    </li>
  )
}

const redRule = 'border-t-[1.5px] border-ink/55'

/**
 * The Research card's heading: the section's own page, above the themes it
 * gathers. It has the serif and no stamp, so it doesn't read as a tenth theme.
 */
const CardHeading = ({ section }: { section: Section }) => {
  const here = usePathname() === section.href
  return (
    <NavigationMenuLink
      active={here}
      render={<Link href={section.href} />}
      className="group flex items-baseline gap-2 rounded-sm border-b border-paper-line px-0 py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span className={cn('font-display relative text-xl leading-tight', here && 'text-ink')}>
        {section.label} overview
        <SquiggleUnderline />
      </span>
      <Dots />
      <ArrowRight
        aria-hidden
        className="arrow-ne size-4 shrink-0 self-center text-muted-foreground"
      />
    </NavigationMenuLink>
  )
}

const SectionCard = ({ section }: { section: Section }) => {
  const { key, entries } = section
  const research = key === 'research'
  const half = Math.ceil(entries.length / 2)
  const columns = research ? [entries.slice(0, half), entries.slice(half)] : [entries]
  return (
    <div
      className={cn(
        'relative max-w-[calc(100vw-4rem)] px-6 pt-6 pb-3',
        research ? 'w-[47rem]' : key === 'about' ? 'w-84' : 'w-72',
      )}
    >
      <span aria-hidden className="tape top-0 right-10 -translate-y-1/2 rotate-2" />
      <div className={redRule}>
        {research && <CardHeading section={section} />}
        <div className="flex gap-10">
          {columns.map((column, i) => (
            <div key={column[0]?.href ?? i} className="flex-1">
              <ul>
                {column.map((entry) => (
                  <CardLine key={entry.href} entry={entry} />
                ))}
              </ul>
              {i === 1 && (
                <p className="font-hand text-ink border-t border-paper-line pt-3 text-right text-lg leading-none">
                  projects in each ↑
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/** The whole site on one card: a big line per section, its pages under it. */
const PhoneMenu = ({ sections }: { sections: Section[] }) => (
  <InPhoneMenu.Provider value>
    <ul className={redRule}>
      {sections.map(({ key, label, href, value, entries }) => {
        // The big line is the section's own page, so it isn't repeated below.
        const pages = entries.filter((entry) => entry.href !== href)
        const research = key === 'research'
        return (
          <li key={key} className="border-b border-paper-line last:border-0">
            <Link href={href} className="flex items-baseline gap-2 py-3">
              <span className="font-display text-xl">{label}</span>
              {value && (
                <>
                  <Dots />
                  <span className="text-sm text-muted-foreground tabular-nums">{value}</span>
                </>
              )}
            </Link>
            {pages.length > 0 && (
              <ul
                className={cn(
                  'border-t border-paper-line',
                  research && 'grid grid-cols-2 gap-x-4 py-1',
                )}
              >
                {pages.map((entry) => (
                  <CardLine key={entry.href} dense={research} entry={entry} />
                ))}
              </ul>
            )}
          </li>
        )
      })}
    </ul>
  </InPhoneMenu.Provider>
)

/**
 * How long a pointer must rest on a trigger before its panel opens. Low enough
 * to read as instant (under the ~100ms a delay becomes noticeable), high enough
 * that sweeping across the bar to reach Contact does not flash three panels.
 */
const OPEN_DELAY_MS = 75

/**
 * Two icons stacked in one cell, crossfading on a state flip so the toggle
 * reads as one mark changing rather than a glyph being swapped out.
 */
function IconSwap({ on, onIcon, offIcon }: { on: boolean; onIcon: ReactNode; offIcon: ReactNode }) {
  const layer =
    'col-start-1 row-start-1 transition-[opacity,scale,filter] duration-200 ease-snappy motion-reduce:transition-opacity'
  const hidden = 'scale-50 opacity-0 blur-[2px] motion-reduce:scale-100 motion-reduce:blur-none'
  return (
    <span className="grid place-items-center">
      <span className={cn(layer, !on && hidden)}>{onIcon}</span>
      <span className={cn(layer, on && hidden)}>{offIcon}</span>
    </span>
  )
}

// ── Theme ──────────────────────────────────────────────────────────────────

function subscribeToThemeClass(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => observer.disconnect()
}

const readIsDark = () => document.documentElement.classList.contains('dark')

// ── Search ─────────────────────────────────────────────────────────────────

// Loaded the first time someone searches, so cmdk isn't on every page.
const loadSearchDialog = () => import('@/components/dial/search-dialog')
const SearchDialog = dynamic(() => loadSearchDialog().then((m) => m.SearchDialog), { ssr: false })

const noSubscription = () => () => {}
const readIsApple = () => /Mac|iPhone|iPad/.test(navigator.platform)

// ── Component ──────────────────────────────────────────────────────────────

interface Navbar4Props {
  nav: NavData
  className?: string
}

const Navbar4 = ({ nav, className }: Navbar4Props) => {
  const [open, setOpen] = useState(false)
  // The close button rolls the menu back up, so it outlives `open` by a moment.
  // Escape and following a link close it at once.
  const [leaving, setLeaving] = useState(false)
  // The desktop panel, controlled so that following a link closes it. Base UI uses null for the closed state.
  const [panel, setPanel] = useState<string | null>(null)
  const [searching, setSearching] = useState(false)
  // Once opened, the dialog stays mounted, so closing it can hand focus back.
  const [searchLoaded, setSearchLoaded] = useState(false)
  const isApple = useSyncExternalStore(noSubscription, readIsApple, () => true)
  const barRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  /** How the last press on a name was made: a tap opens its card first. */
  const pressedWith = useRef('')
  const pathname = usePathname()
  const sections = navSections(nav)
  const current = sectionOf(sections, pathname)

  // The open mobile menu covers the page, so the page behind it leaves the
  // tab order and the accessibility tree (inert), and Escape closes it,
  // handing focus back to the button that opened it.
  useEffect(() => {
    if (!open) return
    const behind = [...document.body.children].filter(
      (el): el is HTMLElement => el instanceof HTMLElement && !el.contains(barRef.current),
    )
    for (const el of behind) el.inert = true
    document.documentElement.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      menuButtonRef.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      for (const el of behind) el.inert = false
      document.documentElement.style.overflow = ''
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const openSearch = () => {
    setOpen(false)
    setLeaving(false)
    setPanel(null)
    setSearchLoaded(true)
    setSearching(true)
  }

  // ⌘K, or Ctrl K off Apple. On a Mac, Ctrl K is a text-editing key.
  const onShortcut = useEffectEvent((event: KeyboardEvent) => {
    if (event.key.toLowerCase() !== 'k' || event.shiftKey || event.altKey) return
    if (isApple ? !event.metaKey || event.ctrlKey : !event.ctrlKey || event.metaKey) return
    event.preventDefault()
    if (event.repeat) return
    if (searching) setSearching(false)
    else openSearch()
  })
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onShortcut(event)
    document.addEventListener('keydown', listener)
    return () => document.removeEventListener('keydown', listener)
  }, [])

  // Arriving on a new page closes whatever panel led there, so the page you
  // chose is what you see, not the menu still hanging over it. Links close the
  // panel on click as well (below); this covers back and forward.
  const [shownPath, setShownPath] = useState(pathname)
  if (shownPath !== pathname) {
    setShownPath(pathname)
    setPanel(null)
  }

  // The <head> script in layout.tsx applies the stored theme before paint;
  // this just mirrors the <html> class.
  const isDark = useSyncExternalStore(subscribeToThemeClass, readIsDark, () => false)

  const toggleDark = () => {
    const next = !isDark
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem('dial-theme', next ? 'dark' : 'light')
  }

  return (
    <header
      data-site-nav
      className={cn('inset-x-0 top-0 z-20 bg-background text-foreground', className)}
    >
      <div className="container">
        <NavigationMenu
          value={panel}
          onValueChange={setPanel}
          delay={OPEN_DELAY_MS}
          className="min-w-full"
          aria-label="Main"
        >
          <div ref={barRef} className="flex w-full justify-between gap-2 py-4">
            {/* Logo. The wordmark used to carry "NSU HCI" as part of the
                drawing, which made the DIAL letters themselves small; the
                mark now stands alone and the lab's full name sits quietly
                beside it, where there is room. */}
            <Link href="/" className="flex items-center">
              <DialLockup
                descriptor="lab"
                wordmarkClassName="w-28 max-w-none sm:w-32"
                textClassName="hidden sm:block"
              />
            </Link>

            {/* Desktop nav */}
            <div className="flex items-center gap-2 xl:gap-8">
              <NavigationMenuList className="hidden gap-0 lg:flex">
                {sections.map((section) => {
                  const here = section.key === current
                  const name = (
                    <span className={cn('relative', here && 'text-foreground')}>
                      {section.label}
                      {here ? (
                        <span
                          aria-hidden
                          className="bg-ink absolute inset-x-0 -bottom-1 h-0.5 rounded-full"
                        />
                      ) : (
                        <SquiggleUnderline />
                      )}
                    </span>
                  )
                  if (section.entries.length === 0)
                    return (
                      <NavigationMenuItem key={section.key}>
                        <NavigationMenuLink
                          render={<Link href={section.href} />}
                          className={cn(
                            navigationMenuTriggerStyle(),
                            'group px-3 text-sm xl:text-base',
                          )}
                        >
                          {name}
                        </NavigationMenuLink>
                      </NavigationMenuItem>
                    )
                  return (
                    <NavigationMenuItem key={section.key} value={section.key}>
                      <NavigationMenuTrigger
                        className="px-3 text-sm xl:text-base"
                        nativeButton={false}
                        role="link"
                        render={<Link href={section.href} />}
                        onPointerDown={(event) => {
                          pressedWith.current = event.pointerType
                        }}
                        onClick={(event) => {
                          // The name goes to its page. Base UI would toggle the
                          // panel on the same click. A finger can't hover, so
                          // its first tap opens the card and its second follows.
                          event.preventBaseUIHandler()
                          const tapped = pressedWith.current === 'touch'
                          pressedWith.current = ''
                          if (tapped && panel !== section.key) {
                            event.preventDefault()
                            setPanel(section.key)
                          } else setPanel(null)
                        }}
                      >
                        {name}
                      </NavigationMenuTrigger>
                      <NavigationMenuContent
                        className="p-0"
                        onClick={(event) => {
                          // Any link chosen on the card closes it at once.
                          if (event.target instanceof Element && event.target.closest('a'))
                            setPanel(null)
                        }}
                      >
                        <SectionCard section={section} />
                      </NavigationMenuContent>
                    </NavigationMenuItem>
                  )
                })}
              </NavigationMenuList>
            </div>

            {/* CTA + search + dark toggle + mobile toggle */}
            <div className="flex items-center gap-2">
              <Link
                href="/contact"
                className={cn(
                  buttonVariants(),
                  'ease-snappy hidden rounded-full px-4 transition-transform duration-150 active:scale-[0.97] md:inline-flex',
                )}
              >
                Contact
              </Link>
              <Button
                variant="ghost"
                aria-label="Search"
                aria-haspopup="dialog"
                aria-keyshortcuts={isApple ? 'Meta+K' : 'Control+K'}
                // A field where the bar has room for one, else its icon.
                className="min-w-8 px-2 xl:w-44 xl:justify-start xl:gap-2 xl:border-border xl:pr-1.5 xl:pl-2.5 xl:hover:border-foreground/40"
                onPointerEnter={() => void loadSearchDialog().catch(() => {})}
                onClick={openSearch}
              >
                <Search className="size-4" />
                <span className="hidden flex-1 text-left font-normal xl:inline">Search…</span>
                <kbd className="hidden rounded-sm border border-border px-1 py-0.5 font-sans text-xs leading-none xl:inline">
                  {isApple ? '⌘K' : 'Ctrl K'}
                </kbd>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Dark mode"
                aria-pressed={isDark}
                onClick={toggleDark}
              >
                <IconSwap
                  on={isDark}
                  onIcon={<Sun className="size-4" />}
                  offIcon={<Moon className="size-4" />}
                />
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label="Main Menu"
                aria-expanded={open}
                aria-controls={open ? 'mobile-menu' : undefined}
                ref={menuButtonRef}
                className="lg:hidden"
                onClick={() => {
                  setOpen(!open)
                  setLeaving(open)
                }}
              >
                <IconSwap
                  on={open}
                  onIcon={<X className="size-4" />}
                  offIcon={<Menu className="size-4" />}
                />
              </Button>
            </div>
          </div>

          {/* Mobile menu */}
          {/* The menu unrolls from the nav bar and back with a CSS clip-path, so
              the shared layout does not need to ship Motion on every route. */}
          {open || leaving ? (
            <div
              id="mobile-menu"
              data-leaving={open ? undefined : ''}
              inert={!open}
              onTransitionEnd={(event) => {
                if (open || event.target !== event.currentTarget) return
                setLeaving(false)
              }}
              className="mobile-menu fixed inset-0 top-(--nav-h) container flex h-[calc(100dvh-var(--nav-h))] w-full flex-col overflow-auto overscroll-contain border-t border-border bg-background lg:hidden"
              onClick={(event) => {
                if (!(event.target instanceof Element) || !event.target.closest('a')) return
                setOpen(false)
              }}
            >
              <div className="py-5">
                <PhoneMenu sections={sections} />
                <Link
                  href="/contact"
                  className={cn(buttonVariants(), 'mt-8 w-fit rounded-full px-5')}
                >
                  Contact
                </Link>
              </div>
            </div>
          ) : null}
        </NavigationMenu>
      </div>
      {searchLoaded && <SearchDialog open={searching} onOpenChange={setSearching} />}
    </header>
  )
}

export { Navbar4 }
