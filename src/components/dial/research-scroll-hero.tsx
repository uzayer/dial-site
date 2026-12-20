'use client'

import {
  motion,
  type MotionStyle,
  type MotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react'
import { useCallback, useEffect, useRef } from 'react'
import { preload } from 'react-dom'

import { cn } from '@/lib/utils'

/**
 * The home page's opening: a dial the page's scroll turns.
 *
 * "It starts with" sits inside two black rings on the left, and DIAL's research
 * commitments are the spokes outside them. One screen holds still while the
 * page scrolls `SCROLL_PER_WORD` a word; the rings turn against each other and
 * their gaps line up whenever a word is level. A short orange bar on the right
 * edge points at that word. It never moves while the words turn: an earlier one
 * that did was distracting.
 *
 * The last word stays put while the next section (`children`) slides up over
 * it at the page's own scroll. When the section's top edge meets the bar it
 * takes it along, and the bar draws out across the edge. So at any scroll
 * position the bar is either pointing at a word or part of the section's edge.
 *
 * Only transforms and opacity change, each on a layer of its own, so a turn
 * moves finished pictures and redraws nothing.
 *
 * With reduced motion the words swap in place and the bar stays where it is;
 * the section still comes up, because that is ordinary page scroll.
 *
 * The section rising over a pinned stage began as Skiper UI's Skiper44
 * (ScrollAnimation_006) by @gurvinder-singh02 (https://gxuri.me), whose free
 * tier requires attribution.
 */

// Drawn from the lab's participatory approach and the nine research themes.
const focusAreas = [
  'listening',
  'lived experience',
  'marginalised communities',
  'feminist futures',
  'women in tech',
  'low-literacy users',
  'digital safety',
  'rural health',
  'computing education',
  'mental wellbeing',
  'the next researcher',
]

const last = focusAreas.length - 1

/** In svh. */
const SCROLL_PER_WORD = 22
/** Degrees between words, and between the rings' gaps. */
const STEP = 18
/** How far down the stage the wheel's centre, the current word and the bar are. Also `--cy`. */
const LEVEL = 0.54
/** The bar's length while it points, as a share of the screen's width. */
const SHORT = 0.06
/** How much of the way from the bar to the top the section climbs while the bar draws across. */
const DRAW_OVER = 0.63

const clamp = (n: number) => Math.min(1, Math.max(0, n))

// Read when the page scrolls, never in markup: the server can't know the
// setting, so markup that depends on it fails hydration.
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Lingers on each whole number, so every word holds still for a moment before it gives way. */
const detent = (n: number) => {
  if (prefersReducedMotion()) return Math.round(n)
  const whole = Math.floor(n)
  const f = n - whole
  return whole + (f < 0.5 ? 4 * f ** 3 : 1 - (2 - 2 * f) ** 3 / 2)
}

/**
 * The wheel's centre (`--cx`, `--cy`), radius (`--r`), where words start
 * (`--start`) and their size (`--fs`). On a phone most of the wheel is off the
 * left edge, so it and the type can both be big. From md, `--u` keeps it all
 * inside short, wide windows.
 */
const geometry =
  '[--cx:-30vw] [--cy:54%] [--fs:10.4vw] [--r:62vw] [--start:67vw] [--u:min(1vw,1.75svh)] md:[--cx:0px] md:[--fs:calc(5.6*var(--u))] md:[--r:calc(31*var(--u))] md:[--start:calc(34.5*var(--u))]'

const barClass = 'absolute right-0 h-[0.9vw] -translate-y-1/2 bg-ink md:h-1.5'

/** A ring with one gap a word, the first level with the current one. */
const Ring = ({ radius, transform }: { radius: number; transform: MotionValue<string> }) => (
  <motion.svg
    viewBox="-100 -100 200 200"
    style={{ transform }}
    className="absolute top-[calc(var(--cy)-var(--r))] left-[calc(var(--cx)-var(--r))] size-[calc(2*var(--r))] will-change-transform"
  >
    <circle
      r={radius}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      pathLength={360 / STEP}
      strokeDasharray="0.78 0.22"
      strokeDashoffset={-0.11}
    />
  </motion.svg>
)

// Short words stay with their neighbour when a phrase breaks over two lines.
const phraseLines = (text: string) =>
  text.replace('in tech', 'in\u00a0tech').replace('the next', 'the\u00a0next').split(' ')

const Spoke = ({
  position,
  index,
  children,
}: {
  position: number
  index: MotionValue<number>
  children: string
}) => {
  const transform = useTransform(
    index,
    (n) => `rotate(${(position - n) * STEP}deg) translate(var(--start), -50%)`,
  )
  // Past a quarter turn a word is off the screen, so it isn't drawn.
  const opacity = useTransform(index, (n) => {
    const away = Math.abs(position - n)
    return away * STEP > 95 ? 0 : Math.max(0.14, 1 - away * 1.4)
  })
  return (
    <motion.span
      style={{ transform, opacity }}
      className="absolute top-(--cy) left-(--cx) origin-top-left leading-[0.95] whitespace-nowrap italic will-change-[transform,opacity] md:leading-[1.2]"
    >
      {phraseLines(children).map((part) => (
        <span key={part} className="max-md:block">
          {part}{' '}
        </span>
      ))}
    </motion.span>
  )
}

interface ResearchScrollHeroProps {
  /** The section that rises over the dial. */
  children?: React.ReactNode
}

const ResearchScrollHero = ({ children }: ResearchScrollHeroProps) => {
  // The focus areas are the site's only Fraunces italic, and they are in the
  // first paint, so the hero preloads the italic file itself. Called here, in a
  // client component, it reaches <head> in the server render but runs in the
  // browser only when the hero renders. From a server component (the layout's
  // preload() or a <link> in the page) it became a hint in the RSC payload,
  // which every page's prefetch of / applied, downloading the italic site-wide.
  preload('/fonts/fraunces-soft50-italic-latin.v1.woff2', {
    as: 'font',
    type: 'font/woff2',
    crossOrigin: 'anonymous',
  })
  const stageRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()

  const { scrollYProgress: trackProgress } = useScroll({
    target: trackRef,
    offset: ['start end', 'end end'],
  })
  /** The current word, fractional between words. */
  const index = useTransform(trackProgress, (p) => (p === 0 ? 0 : detent(p * last)))
  const forward = useTransform(index, (n) => `rotate(${-n * STEP}deg)`)
  const back = useTransform(index, (n) => `rotate(${n * STEP}deg)`)

  // 0 as the section's top edge enters at the bottom, 1 when it reaches the top.
  const { scrollYProgress: rise } = useScroll({
    target: sectionRef,
    offset: ['start end', 'start start'],
  })
  // How far the section has carried the bar: below 0 before they meet, 1 at the
  // top. In pixels, because the stage is the small viewport and the scroll is
  // measured against the current one; a phone's address bar sets them apart.
  const carried = useTransform(rise, (p) => {
    const stage = stageRef.current
    if (p === 0 || !stage || prefersReducedMotion()) return -1
    const bar = stage.clientHeight * LEVEL
    return 1 - ((1 - p) * document.documentElement.clientHeight) / bar
  })
  const pointing = useTransform(carried, (c): number => (c < 0 ? 1 : 0))
  const riding = useTransform(carried, (c): number => (c < 0 ? 0 : 1))
  const drawn = useTransform(
    carried,
    (c) => `scaleX(${SHORT + (1 - SHORT) * clamp(c / DRAW_OVER)})`,
  )
  // The section's shadow is only true while it is rising over something. Once
  // it has settled it is the page, and a shadow still hanging off its bottom
  // edge would print a grey band at the next section's seam.
  const lift = useTransform(rise, [0.85, 1], [1, 0])

  /**
   * Lets the section's hand-drawn strokes (the underline and the circle) draw
   * themselves. They are held undrawn by `data-ink-hold` until the title's
   * foot (where the underline sits) has risen to the middle of the viewport,
   * so they draw as the reader arrives at the words. The settled section is a
   * fallback, in case the title rests below the middle on a short viewport.
   * One-shot: scrolling back up does not re-draw them.
   */
  const releaseInk = useCallback((progress: number) => {
    const section = sectionRef.current
    if (!section || section.hasAttribute('data-ink-go')) return
    const title = section.querySelector('h1')
    const titleArrived = title && title.getBoundingClientRect().bottom <= window.innerHeight * 0.5
    if (titleArrived || progress >= 0.95) section.setAttribute('data-ink-go', '')
  }, [])

  useMotionValueEvent(rise, 'change', releaseInk)

  // A reload part-way down the page starts with progress already past the
  // threshold and no change event to announce it, so check once on mount.
  useEffect(() => {
    if (reduceMotion) sectionRef.current?.setAttribute('data-ink-go', '')
    else releaseInk(rise.get())
  }, [releaseInk, reduceMotion, rise])

  return (
    // `data-hero-root` ships in the server-rendered HTML, so the CSS that takes
    // the nav out of flow applies on the very first paint, with no JS. `clip`,
    // not `hidden`, so the stage still sticks.
    <div data-hero-root className="relative w-full overflow-clip bg-background text-foreground">
      <div className="sticky top-0 h-lvh w-full overflow-clip">
        <p className="sr-only">It starts with</p>
        <ul className="sr-only">
          {focusAreas.map((area) => (
            <li key={area}>{area}</li>
          ))}
        </ul>
        <div
          ref={stageRef}
          aria-hidden
          className={cn(
            'font-display absolute inset-x-0 top-0 h-svh text-[length:var(--fs)] font-light tracking-tight',
            geometry,
          )}
        >
          <Ring radius={98} transform={forward} />
          <Ring radius={91.5} transform={back} />
          <p className="absolute top-(--cy) left-[5vw] -translate-y-1/2 text-[length:5vw] leading-[1.05] font-normal md:left-[calc(8.5*var(--u))] md:text-[length:calc(4*var(--u))]">
            It starts
            <br />
            with
          </p>
          {focusAreas.map((area, i) => (
            <Spoke key={area} position={i} index={index}>
              {area}
            </Spoke>
          ))}
          <motion.span
            style={{ opacity: pointing, width: `${SHORT * 100}%` }}
            className={cn(barClass, 'top-(--cy)')}
          />
        </div>
      </div>
      <div ref={trackRef} aria-hidden style={{ height: `${SCROLL_PER_WORD * last}svh` }} />

      <div className="relative z-20">
        {/* The same bar, from the moment the section takes it. Outside the
            section, which clips its contents. */}
        <motion.span
          aria-hidden
          style={{ opacity: riding, transform: drawn }}
          className={cn(barClass, 'top-0 z-10 w-full origin-right will-change-transform')}
        />
        <motion.section
          ref={sectionRef}
          data-ink-hold
          // Motion animates a custom property from a motion value, but its style
          // type does not list them; the shadow class reads `--lift`.
          style={{ '--lift': lift } as unknown as MotionStyle}
          className={cn(
            // As tall as its contents, not a full viewport: the page that follows
            // is the same paper, so it rises with the section. pt clears the
            // fixed nav.
            'relative flex w-full flex-col overflow-hidden border-t border-border bg-background pt-28 pb-4 md:pt-32 md:pb-6',
            // A shadow thrown upward onto the dial.
            'shadow-[0_-32px_64px_-24px_oklch(0.19_0.012_60/calc(0.22*var(--lift,1)))] dark:shadow-[0_-32px_64px_-24px_oklch(0_0_0/calc(0.6*var(--lift,1)))]',
          )}
        >
          {children}
        </motion.section>
      </div>
    </div>
  )
}

export { ResearchScrollHero }
