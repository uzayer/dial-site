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
import { SquiggleUnderline } from '@/components/dial/marks'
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
import { chooseTheme, followThemeChanges } from '@/lib/dial/theme'
import { cn } from '@/lib/utils'

// ── Navigation data ────────────────────────────────────────────────────────

export interface NavData {
  researchThemes: {
    id: string
    title: string
    slug: string
    projects: number
    examples?: string[]
  }[]
  projectCount: number
  publicationCount: number
  awardCount: number
  /** Current members, without alumni. */
  teamCount: number
  since: number | null
  /** The newest News entry's date, already formatted. */
  latestNews: string | null
}

/** One theme line on the Research index card. */
interface Entry {
  href: string
  title: string
  examples?: string[]
  ink: string
  mark: ReactNode
}

type SectionKey =
  | 'research'
  | 'projects'
  | 'publications'
  | 'awards'
  | 'people'
  | 'news'
  | 'about'
  | 'join'

interface Section {
  key: SectionKey
  label: string
  href: string
  /** What its big line says on a phone. */
  value?: string
  /** The card under its name. Only Research carries sub-items; everything else is direct. */
  entries: Entry[]
}

const navSections = (nav: NavData): Section[] => {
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
        examples: theme.examples,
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
      value: String(nav.publicationCount),
      entries: [],
    },
    {
      key: 'awards',
      label: 'Awards',
      href: '/awards',
      value: String(nav.awardCount),
      entries: [],
    },
    {
      key: 'people',
      label: 'People',
      href: '/people',
      value: String(nav.teamCount),
      entries: [],
    },
    {
      key: 'news',
      label: 'News',
      href: '/news',
      value: nav.latestNews ?? undefined,
      entries: [],
    },
    {
      key: 'about',
      label: 'About',
      href: '/about',
      value: since,
      entries: [],
    },
    {
      key: 'join',
      label: 'Join us',
      href: '/join-us',
      value: 'no prerequisites',
      entries: [],
    },
  ]
}

const sectionOf = (sections: Section[], pathname: string) =>
  sections.find(({ href, entries }) =>
    [href, ...entries.map((entry) => entry.href)].some(
      (page) => pathname === page || pathname.startsWith(`${page}/`),
    ),
  )?.key

// ── The Research card ──────────────────────────────────────────────────────

const InPhoneMenu = createContext(false)

const Dots = () => (
  <span aria-hidden className="min-w-3 flex-1 border-b-2 border-dotted border-foreground/25" />
)

const CardLine = ({ entry, dense }: { entry: Entry; dense?: boolean }) => {
  const phone = useContext(InPhoneMenu)
  const here = usePathname() === entry.href
  const className = cn(
    'group flex items-center gap-3 rounded-sm px-0 outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
    dense ? 'py-1.5' : 'py-2.5',
  )
  const line = (
    <>
      <span className="mark-lift shrink-0">
        <Stamp ink={entry.ink} cancelled={here}>
          {entry.mark}
        </Stamp>
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn('relative block truncate text-sm font-medium', here && 'text-ink')}>
          {entry.title}
          <SquiggleUnderline />
        </span>
        {!dense && entry.examples && entry.examples.length > 0 && (
          <span className="block truncate text-xs text-muted-foreground">
            {entry.examples.join(', ')}
          </span>
        )}
      </span>
    </>
  )
  return (
    <li className="border-b border-paper-line last:border-0 lg:last:border-b">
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

const CardHeading = ({ section }: { section: Section }) => {
  const here = usePathname() === section.href
  return (
    <NavigationMenuLink
      active={here}
      render={<Link href={section.href} />}
      className="group flex items-baseline gap-2 rounded-sm border-b border-paper-line px-0 py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span className={cn('font-display relative text-xl leading-tight', here && 'text-ink')}>
        All research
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

/** Research index card: 3-column grid of stamped themes with flagship project names. */
const ResearchCard = ({ section }: { section: Section }) => (
  <div className="relative w-[56rem] max-w-[calc(100vw-4rem)] px-6 pt-6 pb-4">
    <span aria-hidden className="tape top-0 right-10 -translate-y-1/2 rotate-2" />
    <div className={redRule}>
      <CardHeading section={section} />
      <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
        {section.entries.map((entry) => (
          <CardLine key={entry.href} entry={entry} />
        ))}
      </ul>
    </div>
  </div>
)

const PhoneMenu = ({ sections }: { sections: Section[] }) => (
  <InPhoneMenu.Provider value>
    <ul className={redRule}>
      {sections.map(({ key, label, href, value, entries }) => {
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
            {entries.length > 0 && (
              <ul
                className={cn(
                  'border-t border-paper-line',
                  research && 'grid grid-cols-2 gap-x-4 py-1',
                )}
              >
                {entries.map((entry) => (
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

const OPEN_DELAY_MS = 75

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
  const [leaving, setLeaving] = useState(false)
  // Always closed by default; opens on hover (75ms intent delay) or touch tap.
  const [panel, setPanel] = useState<string | null>(null)
  const [searching, setSearching] = useState(false)
  const [searchLoaded, setSearchLoaded] = useState(false)
  const isApple = useSyncExternalStore(noSubscription, readIsApple, () => true)
  const barRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const pressedWith = useRef('')
  const pathname = usePathname()
  const sections = navSections(nav)
  const current = sectionOf(sections, pathname)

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

  const [shownPath, setShownPath] = useState(pathname)
  if (shownPath !== pathname) {
    setShownPath(pathname)
    setPanel(null)
  }

  const isDark = useSyncExternalStore(subscribeToThemeClass, readIsDark, () => false)
  useEffect(() => followThemeChanges(), [])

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
            <Link href="/" className="flex shrink-0 items-center">
              <DialLockup
                descriptor="lab"
                wordmarkClassName="w-28 max-w-none sm:w-32"
                textClassName="hidden 2xl:block"
              />
            </Link>

            {/* Desktop flat direct bar: only Research has a theme dropdown */}
            <div className="flex items-center">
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
                          active={pathname === section.href}
                          render={<Link href={section.href} />}
                          className={cn(
                            navigationMenuTriggerStyle(),
                            'group px-2.5 text-sm xl:px-3 xl:text-[0.95rem]',
                          )}
                        >
                          {name}
                        </NavigationMenuLink>
                      </NavigationMenuItem>
                    )
                  return (
                    <NavigationMenuItem key={section.key} value={section.key}>
                      <NavigationMenuTrigger
                        className="px-2.5 text-sm xl:px-3 xl:text-[0.95rem]"
                        nativeButton={false}
                        role="link"
                        render={<Link href={section.href} />}
                        onPointerDown={(event) => {
                          pressedWith.current = event.pointerType
                        }}
                        onClick={(event) => {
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
                          if (event.target instanceof Element && event.target.closest('a'))
                            setPanel(null)
                        }}
                      >
                        <ResearchCard section={section} />
                      </NavigationMenuContent>
                    </NavigationMenuItem>
                  )
                })}
              </NavigationMenuList>
            </div>

            {/* CTA + search + dark toggle + mobile toggle */}
            <div className="flex shrink-0 items-center gap-1.5">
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
                size="icon"
                aria-label="Search"
                aria-haspopup="dialog"
                aria-keyshortcuts={isApple ? 'Meta+K' : 'Control+K'}
                onPointerEnter={() => void loadSearchDialog().catch(() => {})}
                onClick={openSearch}
              >
                <Search aria-hidden className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Dark mode"
                aria-pressed={isDark}
                onClick={() => chooseTheme(!isDark)}
              >
                <IconSwap
                  on={isDark}
                  onIcon={<Sun aria-hidden className="size-4" />}
                  offIcon={<Moon aria-hidden className="size-4" />}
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
                  onIcon={<X aria-hidden className="size-4" />}
                  offIcon={<Menu aria-hidden className="size-4" />}
                />
              </Button>
            </div>
          </div>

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
