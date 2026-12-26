import { CropMarks, FactMark } from '@/components/dial/marks'
import { RisoArt, type RisoVariant } from '@/components/dial/riso'
import { enterStep } from '@/lib/dial/motion'
import { label, lede, pageTitle } from '@/lib/dial/typography'
import { cn } from '@/lib/utils'

export interface PageFact {
  value: string
  label: string
}

interface PageHeaderProps {
  /** Small label above the title, e.g. the section of the site. */
  eyebrow?: string
  /** A node, so the words can be marked. */
  title: React.ReactNode
  description?: string
  /** Derived counts. Keep to two or three. */
  facts?: PageFact[]
  /**
   * Without the printer's marks: no crop marks, no figure marks, and grey
   * rules. For Home, where the lab's marked name is the one thing in colour.
   */
  plain?: boolean
  /** Set beside the description, facts and children from `lg`, and after them below it. */
  aside?: React.ReactNode
  children?: React.ReactNode
  /**
   * Stagger the header in on mount. Off where something else already stages
   * the arrival, like Home's scroll band.
   */
  animateIn?: boolean
  /** Which printed composition sits in the header's open margin. */
  art?: RisoVariant
  /**
   * Run the composition off the right edge of the sheet instead of tucking it
   * into the margin.
   */
  bleed?: boolean
  /**
   * The ink this header prints in, as a CSS value (`var(--ink-violet)`). Sets
   * `--header-ink`, which the marks, the rule and any wash read from.
   */
  ink?: string
  /** A large drawn mark set against the title - a Research Theme's glyph. */
  glyph?: React.ReactNode
  className?: string
}

/**
 * The header for directory and detail pages.
 *
 * Directory pages (no description or aside) print as an Editorial Masthead:
 * Fraunces display title on the left and derived figures aligned to the right
 * on the same horizontal band above an ink hairline, so real content starts
 * above the fold without explanatory prose or numbered figure captions.
 */
const PageHeader = ({
  eyebrow,
  title,
  description,
  facts,
  plain = false,
  aside,
  children,
  animateIn = true,
  art,
  bleed = true,
  ink,
  glyph,
  className,
}: PageHeaderProps) => {
  const step = (i: number) => (animateIn ? { className: 'enter', style: enterStep(i) } : {})
  const rule = animateIn ? { className: 'enter-rule', style: enterStep(2) } : {}

  // Compact Editorial Masthead for directory pages without a lede or aside.
  const isMasthead = !description && !aside && !glyph

  if (isMasthead) {
    return (
      <header
        style={ink ? ({ '--header-ink': ink } as React.CSSProperties) : undefined}
        className={cn('relative isolate container pt-14 pb-10 md:pt-20 md:pb-12', className)}
      >
        {!plain && <CropMarks className="ink-mark-soft top-6 md:top-10" />}
        {/* In the compact masthead, right-aligned facts occupy the same margin
            as the artwork, so only render art when the header has no facts. */}
        {art && !facts?.length && (
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -right-5 bottom-0 -z-10 w-[18rem] overflow-clip max-lg:hidden"
          >
            <RisoArt
              variant={art}
              className="absolute -right-14 bottom-2 size-56 opacity-80 xl:size-64"
            />
          </div>
        )}
        {eyebrow && (
          <p {...step(0)} className={cn(label, 'mb-3', step(0).className)}>
            {eyebrow}
          </p>
        )}
        <div className="relative grid gap-6 pb-7 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div {...step(1)} className={cn('relative w-fit', step(1).className)}>
            <h1 className={pageTitle}>{title}</h1>
          </div>

          {facts && facts.length > 0 && (
            <ul
              {...step(2)}
              className={cn(
                'relative z-10 flex flex-wrap items-end divide-x',
                plain ? 'divide-border' : 'divide-ink/25',
                step(2).className,
              )}
            >
              {facts.map((fact, i) => (
                <li
                  key={fact.label}
                  className={cn('flex flex-col gap-1 pr-5 last:pr-0', i > 0 && 'pl-5')}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-display text-3xl leading-none tabular-nums md:text-4xl">
                      {fact.value}
                    </span>
                    {!plain && <FactMark label={fact.label} className="ink-mark size-4 shrink-0" />}
                  </div>
                  <span className="font-hand text-ink text-lg leading-none">{fact.label}</span>
                </li>
              ))}
            </ul>
          )}

          <span
            aria-hidden
            {...rule}
            className={cn(
              'absolute inset-x-0 bottom-0 h-px',
              plain ? 'bg-border' : 'ink-rule',
              rule.className,
            )}
          />
        </div>
        {children && (
          <div {...step(3)} className={cn('mt-6', step(3).className)}>
            {children}
          </div>
        )}
      </header>
    )
  }

  const body = (
    <>
      {(description || facts?.length) && (
        <div className={cn('flex flex-col gap-10 pt-6', !aside && 'relative mt-10')}>
          <span
            aria-hidden
            {...rule}
            className={cn(
              'absolute inset-x-0 top-0 h-px',
              plain ? 'bg-border' : 'ink-rule',
              rule.className,
            )}
          />
          {description && (
            <p {...step(3)} className={cn(lede, step(3).className)}>
              {description}
            </p>
          )}
          {facts && facts.length > 0 && (
            <ul
              {...step(4)}
              style={{ ['--fact-cols' as string]: facts.length }}
              className={cn(
                'relative z-10 grid w-full grid-cols-[repeat(var(--fact-cols),minmax(0,1fr))] border-y sm:w-fit sm:grid-cols-[repeat(var(--fact-cols),auto)] lg:max-w-2xl',
                plain ? 'border-border' : 'border-ink/40',
                step(4).className,
              )}
            >
              {facts.map((fact, i) => (
                <li
                  key={fact.label}
                  className={cn(
                    'flex min-w-0 flex-col gap-1.5 py-4 pr-3 sm:pr-8',
                    i > 0 && 'border-l pl-3 sm:pl-6',
                    i > 0 && (plain ? 'border-border' : 'border-ink/25'),
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-display text-4xl leading-none tabular-nums sm:text-5xl">
                      {fact.value}
                    </span>
                    {!plain && <FactMark label={fact.label} className="ink-mark size-5 shrink-0" />}
                  </div>
                  <span className="font-hand text-ink pt-1 text-lg leading-tight text-balance sm:text-xl sm:leading-none">
                    {fact.label}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {children && <div {...step(5)}>{children}</div>}
    </>
  )

  return (
    <header
      style={ink ? ({ '--header-ink': ink } as React.CSSProperties) : undefined}
      className={cn('relative isolate container pt-20 pb-16 md:pt-32 md:pb-24', className)}
    >
      {!plain && <CropMarks className="ink-mark-soft top-8 md:top-14" />}
      {art && (
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 -right-5 bottom-0 -z-10 w-[20rem] overflow-clip max-lg:hidden xl:w-[24rem]"
        >
          <RisoArt
            variant={art}
            className={cn(
              'absolute opacity-90',
              bleed
                ? '-right-16 bottom-4 size-[22rem] xl:-right-20 xl:size-[26rem]'
                : 'right-0 bottom-8 size-56 xl:size-64',
            )}
          />
        </div>
      )}
      {eyebrow && (
        <p {...step(0)} className={cn(label, step(0).className)}>
          {eyebrow}
        </p>
      )}
      {glyph && (
        <div {...step(1)} className={cn('relative mt-6 w-fit', step(1).className)}>
          {glyph}
        </div>
      )}
      <div
        {...step(1)}
        className={cn('relative w-fit', (eyebrow || glyph) && 'mt-4', step(1).className)}
      >
        <h1 className={pageTitle}>{title}</h1>
      </div>

      {aside ? (
        <div className="relative mt-10 lg:grid lg:grid-cols-[minmax(0,1fr)_28rem] lg:gap-16">
          <div>{body}</div>
          <div className="mt-12 max-w-md lg:mt-8">{aside}</div>
        </div>
      ) : (
        body
      )}
    </header>
  )
}

export { PageHeader }
