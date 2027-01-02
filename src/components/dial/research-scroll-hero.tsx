'use client'

import {
  motion,
  type MotionStyle,
  type MotionValue,
  useMotionTemplate,
  useScroll,
  useTransform,
} from 'motion/react'
import { type RefObject, useRef } from 'react'
import { preload } from 'react-dom'

import { cn } from '@/lib/utils'

/**
 * Scroll-driven manifesto hero.
 *
 * A sticky "We research technology for" holds still while the people DIAL
 * works with scroll past it in normal flow, moved by the page's own scroll.
 * Every line except the one in the slot is ghosted, so the rest of the list
 * reads as a faint column above and below (below only, under xl). Once the last line reaches the
 * slot, the whole stage sticks and the panel rises over it like a sheet
 * lifting onto the page, while the stage scales down and blurs beneath it. The
 * panel is the same paper as the page (there is no theme flip), so it is
 * separated by a rising shadow and a dimming of the stage rather than by colour.
 *
 * The list is never moved by JavaScript: it is server-rendered in place and
 * the browser scrolls it, so it paints on first load and costs nothing to
 * animate. Motion only drives each line's opacity, from the page's scroll, and
 * the scale, blur and scrim, from the panel's scroll progress.
 *
 * Side by side from xl, as in the original, with the join between the headline
 * and the list on the page's centre line, so the headline never moves as the
 * words change. The type scales with the viewport there, so that the headline
 * fits the left half. Narrower, the list runs underneath
 * the headline and the slot is the line directly below it. On phones the type
 * scales with the viewport so that no line wraps: the headline is the longest,
 * 12em wide, and fills the width between the page's 2rem gutters.
 *
 * With reduced motion the scale, blur and scrim are dropped; the list still
 * scrolls, because that is ordinary page scroll. CSS drops them, not
 * `useReducedMotion`: the server can't know the setting, so markup that depends
 * on it fails hydration.
 *
 * Adapted from Skiper UI's Skiper44 (ScrollAnimation_006) by @gurvinder-singh02
 * (https://gxuri.me), itself an inspired rebuild of scroll treatments on
 * nextjs.org and devouringdetails.com. Free tier requires attribution.
 */

// Who the lab researches technology for. Each group has a project behind it:
// Tech for RMG Workers, Next Billion Users, Shondhi, Shonabondhu, Jyoti,
// Shonchalon and Bap re Bap, in that order.
const people = [
  'garment workers',
  'women sharing a phone',
  'children with autism',
  'families facing floods',
  'visually impaired people',
  'stroke survivors',
  'drivers in heavy traffic',
]

// Where the headline rests, and so where the slot is. The top padding matches
// it so the headline starts exactly where it will stick, with no jump.
const restAt = '42vh'

// The stage sticks once the last line has reached the slot: its top then sits
// that many lines above the headline. Using `em` keeps this right at every
// breakpoint's font size, since lines are 1.4em tall.
const stageStickTop = `calc(${restAt} - ${people.length - 1} * 1.4em)`

const ghostOpacity = 0.1

/**
 * One line of the list, ghosted by its own opacity unless it is in the slot.
 * Not by a translucent sheet of paper over the list: blending the page's colour
 * over itself rounds to a slightly different one, which showed as a box, and
 * the sheet's edge cut through the descenders of the line in the slot.
 */
const PersonLine = ({
  children,
  index,
  listRef,
  scrollY,
}: {
  children: string
  index: number
  listRef: RefObject<HTMLUListElement | null>
  scrollY: MotionValue<number>
}) => {
  // The hero opens the page with the first line in the slot, and each line
  // scrolled brings up the next. The last one stays: the stage sticks there.
  const opacity = useTransform(scrollY, (y) => {
    const lineHeight = (listRef.current?.offsetHeight ?? 0) / people.length
    const inSlot = lineHeight ? Math.min(y / lineHeight, people.length - 1) : 0
    // Full within a third of a line of the slot, ghosted from two thirds away.
    const fade = Math.min(Math.max(2 - 3 * Math.abs(index - inSlot), 0), 1)
    return ghostOpacity + (1 - ghostOpacity) * fade
  })

  return (
    <motion.li style={{ opacity }} className="whitespace-nowrap">
      {children}
    </motion.li>
  )
}

interface ResearchScrollHeroProps {
  className?: string
  /** Rendered inside the panel that rises over the opening stage. */
  children?: React.ReactNode
}

const ResearchScrollHero = ({ className, children }: ResearchScrollHeroProps) => {
  // The list below is the site's only Fraunces italic, and they are in
  // the first paint, so the hero preloads the italic file itself. Called here,
  // in a client component, it reaches <head> in the server render but runs in
  // the browser only when the hero renders. From a server component (the
  // layout's preload() or a <link> in the page) it became a hint in the RSC
  // payload, which every page's prefetch of / applied, downloading the italic
  // site-wide.
  preload('/fonts/fraunces-soft50-italic-latin.v1.woff2', {
    as: 'font',
    type: 'font/woff2',
    crossOrigin: 'anonymous',
  })
  const panelRef = useRef<HTMLElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const { scrollY } = useScroll()

  // 0 when the panel's top enters the viewport, 1 when its bottom leaves it.
  const { scrollYProgress: panelProgress } = useScroll({
    target: panelRef,
    offset: ['start end', 'end start'],
  })
  // 0 -> 1 as the panel rises, reaching 1 when it has settled at the top.
  const { scrollYProgress: riseProgress } = useScroll({
    target: panelRef,
    offset: ['start end', 'start start'],
  })

  const stageScale = useTransform(panelProgress, [0.2, 1], [1, 0.5])
  const stageBlur = useTransform(panelProgress, [0.2, 0.8], [0, 8])
  const panelScale = useTransform(panelProgress, [0, 0.3], [0.98, 1])
  // The stage dims as the sheet comes over it, which is what makes a panel the
  // same colour as the page read as a separate layer.
  const stageScrim = useTransform(riseProgress, [0.2, 1], [0, 0.08])
  // The sheet's lift - the shadow it throws up onto the stage - is only true
  // while it is rising over something. Once it has settled it is the page, and
  // a shadow still hanging off its bottom edge printed a grey band between it
  // and the next section, so the paper changed colour at the seam.
  const lift = useTransform(riseProgress, [0.85, 1], [1, 0])

  // Full transform strings rather than Motion's `scale` shorthand, which is not
  // hardware-accelerated and drops frames while the page is loading.
  const stageTransform = useMotionTemplate`scale(${stageScale})`
  const panelTransform = useMotionTemplate`scale(${panelScale})`
  const stageBackdrop = useMotionTemplate`blur(${stageBlur}px)`

  return (
    // `data-hero-root` ships in the server-rendered HTML, so the CSS that takes
    // the nav out of flow applies on the very first paint, with no JS.
    <div
      data-hero-root
      className={cn(
        // Clipped on both axes, as the stage reaches past the hero's edges.
        // `clip`, not `hidden`, so the sticky stage still sticks.
        'relative flex w-full flex-col items-center overflow-clip bg-background text-foreground',
        className,
      )}
      style={{ paddingTop: restAt }}
    >
      <motion.div
        style={{
          top: stageStickTop,
          transform: stageTransform,
        }}
        className="font-display sticky motion-reduce:transform-none! flex flex-col px-6 pb-10 text-[length:min(2.25rem,calc((100vw-4rem)/12.1))] leading-[1.4] tracking-tight md:text-6xl xl:grid xl:text-[length:min(3.75rem,3.6vw)] xl:w-full xl:grid-cols-2 xl:gap-4"
      >
        {/* Above the list: a line's opacity makes it a layer of its own, which
            would otherwise paint over the headline and its solid bands. */}
        <div className="sticky z-10 h-fit xl:justify-self-end" style={{ top: restAt }}>
          <p className="absolute bottom-full z-20 mb-3 font-sans text-sm tracking-normal whitespace-nowrap text-muted-foreground md:mb-4 md:text-base">
            HCI research at North South University
          </p>
          <p className="relative z-20 whitespace-nowrap">We research technology for</p>
          {/* Below xl the list passes underneath the headline; a solid band
              hides it there, so ghost lines never show through the words. */}
          <div
            aria-hidden
            className="absolute inset-y-0 left-1/2 z-[15] w-screen -translate-x-1/2 bg-background xl:hidden"
          />
          {/* Below xl the slot is the line under the headline, so lines that
              have passed it are hidden: ghosted above the headline, they made
              it read as one more item in the list. */}
          <div
            aria-hidden
            className="pointer-events-none absolute bottom-0 left-1/2 z-10 h-[60vh] w-screen -translate-x-1/2 bg-background xl:hidden"
          />
        </div>
        <ul ref={listRef} className="h-fit font-light italic">
          {people.map((group, index) => (
            <PersonLine key={group} index={index} listRef={listRef} scrollY={scrollY}>
              {group}
            </PersonLine>
          ))}
        </ul>
        <motion.div
          aria-hidden
          style={{ backdropFilter: stageBackdrop }}
          className="pointer-events-none absolute inset-0 z-30 motion-reduce:hidden"
        />
      </motion.div>

      {/* Dims everything behind the panel as it rises. Absolute over the whole
          hero rather than inside the stage, so it veils the viewport and not
          just the text block, and stays under the panel (z-20). */}
      <motion.div
        aria-hidden
        style={{ opacity: stageScrim }}
        className="pointer-events-none absolute inset-0 z-[15] bg-foreground motion-reduce:hidden"
      />

      <motion.section
        ref={panelRef}
        // Motion animates a custom property from a motion value, but its style
        // type does not list them; the shadow class reads `--lift`.
        style={{ transform: panelTransform, '--lift': lift } as unknown as MotionStyle}
        className={cn(
          // As tall as its contents, not a full viewport: the page that follows
          // is the same paper, so it rises with the sheet and the rise still
          // finishes. Forcing a screen's height centred the header in it and
          // left most of a screen of empty paper under the partner strip. pt
          // clears the fixed nav, so the sheet does not arrive tight under it.
          'relative z-20 mt-[20vh] flex w-full flex-col overflow-clip rounded-t-4xl border-t border-border bg-background pt-28 pb-4 text-foreground md:pt-32 md:pb-6',
          // Only the top is rounded: the bottom runs straight into the page,
          // and rounded corners there showed the dimmed stage in the notches.
          // Lifts off the page: a shadow thrown upward onto the stage.
          'motion-reduce:transform-none! motion-reduce:[--lift:0]!',
          'shadow-[0_-32px_64px_-24px_oklch(0.19_0.012_60/calc(0.22*var(--lift,1)))] dark:shadow-[0_-32px_64px_-24px_oklch(0_0_0/calc(0.6*var(--lift,1)))]',
        )}
      >
        {children}
      </motion.section>
    </div>
  )
}

export { ResearchScrollHero }
