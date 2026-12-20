import Link from 'next/link'

import { cn } from '@/lib/utils'

export interface SentencePartner {
  name: string
  logo?: { src: string; width: number; height: number } | null
}

/**
 * A logo set as a word, linked to the work. A wordmark stands in for the name,
 * in plain black or white; a crest is unreadable this small, so it sits before
 * the written name. With no logo on record the name is written out.
 *
 * Hovered, the logo lifts and takes its own colours. The filters are the same list in
 * both states, so the change eases rather than snaps.
 */
const InlineLogo = ({
  partner,
  name,
  crest,
  darkInk,
  href,
  className,
}: {
  partner?: SentencePartner
  name: string
  crest?: boolean
  /** Has near-black parts, which on dark paper are turned light with the hue kept. */
  darkInk?: boolean
  href: string
  /** The logo's height and baseline, in em, so it sits on the line like type. */
  className: string
}) => {
  const logo = partner?.logo
  return (
    <Link href={href} className="group inline-block whitespace-nowrap text-foreground">
      {logo && (
        <span
          className={cn(
            'mark-lift inline-block',
            crest ? 'mr-[0.3em]' : '[--lift-scale:1] [--lift-tilt:-2deg]',
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- static SVGs; next/image adds nothing here */}
          <img
            src={logo.src}
            alt={crest ? '' : name}
            width={logo.width}
            height={logo.height}
            loading="lazy"
            decoding="async"
            className={cn(
              'ease-snappy inline-block w-auto max-w-none hue-rotate-0 invert-0 transition-[filter] duration-200 dark:invert',
              crest
                ? 'grayscale group-focus-visible:grayscale-0 pointer-fine:group-hover:grayscale-0'
                : 'brightness-0 group-focus-visible:brightness-100 pointer-fine:group-hover:brightness-100',
              darkInk
                ? 'dark:group-focus-visible:hue-rotate-180 dark:pointer-fine:group-hover:hue-rotate-180'
                : 'dark:group-focus-visible:invert-0 dark:pointer-fine:group-hover:invert-0',
              className,
            )}
          />
        </span>
      )}
      {(crest || !logo) && name}
    </Link>
  )
}

/**
 * Who the lab works with and what came of it, as one sentence with the logos
 * set in it. Written by hand from the Grant, Project and News records: a new
 * partner here means new wording. The full list is on About.
 */
export const PartnerSentence = ({
  partners,
  className,
}: {
  partners: SentencePartner[]
  className?: string
}) => {
  const by = (word: string) => partners.find((p) => p.name.includes(word))
  return (
    <p
      className={cn(
        'font-display text-2xl leading-[1.6] text-balance text-muted-foreground md:text-3xl md:leading-[1.6]',
        className,
      )}
    >
      Our research has been funded by{' '}
      <InlineLogo
        partner={by('Google')}
        name="Google"
        href="/projects/next-billion-users"
        className="h-[1.02em] align-[-0.27em]"
      />
      , the{' '}
      <InlineLogo
        partner={by('Gates')}
        name="Gates Foundation"
        darkInk
        href="/projects/shohojoyi"
        className="h-[0.74em] align-[-0.02em]"
      />{' '}
      and{' '}
      <InlineLogo
        partner={by('BRAC')}
        name="BRAC University"
        crest
        darkInk
        href="/projects/tech-for-rmg-workers"
        className="h-[1.35em] align-[-0.32em]"
      />
      . We built low-cost stroke wearables with{' '}
      <InlineLogo
        partner={by('Cardiff')}
        name="Cardiff University"
        crest
        href="/projects/shonchalon"
        className="h-[1.25em] align-[-0.28em]"
      />
      , and held summer and winter schools with{' '}
      <InlineLogo
        partner={by('SIGCHI')}
        name="ACM SIGCHI"
        darkInk
        href="/news/sigchi-summer-school-2019-bangladesh"
        className="mr-[0.12em] h-[1.2em] align-[-0.27em]"
      />
      .
    </p>
  )
}
