import type { CSSProperties } from 'react'

import { cn } from '@/lib/utils'

/**
 * DIAL's logo, drawn inline from the same outlines as `public/dial-logo.svg`.
 *
 * Inline rather than an <img> so the strokes take `currentColor`: the mark
 * prints in whatever ink its context sets, and dark mode needs no `invert`.
 *
 * One mark, four forms:
 * - `DialLockup descriptor="lab"` - wordmark + "Design Inclusion & Access
 *   Lab". The site header, and the default.
 * - `DialLockup descriptor="university"` - wordmark + "North South University
 *   HCI", where the university should be named alongside the lab.
 * - `DialWordmark` - the letters alone, where the context already names the
 *   university (the footer).
 * - `DialMark` - the D alone, for small square spaces: favicon, avatar, icon.
 */

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeMiterlimit: 10,
  strokeWidth: 9,
} as const

// The D: three nested outlines.
const D_PATHS = [
  'M.635789,143.598307c15.538818-.056152,31.077637-.112427,46.616455-.168579-.050842,20.143921-.101746,40.287842-.152527,60.431763,28.590637-.117676,57.181213-.235229,85.771851-.352905,12.902832-11.863159,25.805664-23.72644,38.708496-35.5896.03833-23.091309.076721-46.182617.115051-69.273926-12.766724-14.209473-25.533386-28.419067-38.30011-42.62854-27.273682-.034241-58.793274,1.173401-86.066956,1.139099.063843,21.245544.127747,42.491028.19165,63.736511-15.627808.087769-31.255615.175659-46.883423.263428',
  'M26.083055,163.639811c-.048218,23.067383-.096497,46.134766-.144714,69.202148,37.526794.104492,75.053528.209106,112.580322.313599,18.620605-17.111816,37.241211-34.223511,55.861816-51.335327-.092041-31.935791-.184082-63.871704-.276123-95.807495-18.528564-18.366943-37.057129-36.733826-55.585693-55.100769-36.11145.032043-76.468872,1.306091-112.580322,1.338135v72.610168',
  'M4.989244,147.038004c-.07843,36.39209-.15686,72.784302-.235291,109.176392,50.235291.313721,100.470581.627441,150.705872.941162,20.039246-18.980347,40.07843-37.960815,60.117676-56.941162l.470581-133.882324c-21.137268-19.686279-42.274536-39.372559-63.411804-59.058838-49.372559-.07843-98.745056-.15686-148.117615-.235291.15686,37.960815.313721,75.92157.470581,113.882385',
]

const D = () => (
  <g {...stroke}>
    {D_PATHS.map((d) => (
      <path key={d} d={d} />
    ))}
  </g>
)

// I, A and L.
const IAL = () => (
  <g {...stroke}>
    <rect x="271.565201" y="30.906209" width="21.336971" height="202.809721" />
    <rect x="249.921977" y="7.453532" width="64.623419" height="248.777791" />
    <polygon points="815.812766 213.542643 815.812766 234.882609 680.492202 234.882609 680.492202 234.182658 679.622207 234.182658 679.622207 31.37266 700.962173 31.37266 700.962173 213.542643 815.812766 213.542643" />
    <polygon points="839.272727 191.902628 839.272727 256.522623 657.982193 256.522623 657.982193 7.922648 722.602188 7.922648 722.602188 191.902628 839.272727 191.902628" />
    <path d="M539.0481,254.802622c29.710938.217407,59.421875.434998,89.132812.652344-47.024658-82.149994-94.049316-164.300018-141.074097-246.450104-47.766418,82.150085-95.532837,164.30011-143.299316,246.450104,30.452759-.178223,60.905457-.356445,91.358215-.534668,4.039246-7.098022,8.07843-14.196136,12.117676-21.294159-22.274536-.078369-44.549011-.15686-66.823547-.235229,35.549011-60.235352,71.098022-120.470581,106.646973-180.705933l104.882446,181.411743c-21.647095-.15686-43.294067-.313721-64.941162-.470581,4,7.058838,8,14.117706,12,21.176483Z" />
    <path d="M517.11536,210.891917c9.820801-.087585,19.641479-.17514,29.46228-.262726-19.866821-35.844116-39.733521-71.688354-59.600342-107.532471-19.955811,35.755127-39.911621,71.510254-59.867493,107.265381,10.959839.127197,21.919617.254517,32.879456.381714,9.039185-15.696045,18.078369-31.392212,27.117554-47.088257,10.002808,15.745453,20.005737,31.490906,30.008545,47.236359Z" />
  </g>
)

export function DialWordmark({
  className,
  style,
  title = 'DIAL',
}: {
  className?: string
  // For surfaces without the DIAL Tailwind build, e.g. the Payload admin.
  style?: CSSProperties
  title?: string
}) {
  return (
    <svg
      viewBox="0 0 843.772727 264"
      role="img"
      aria-label={title}
      className={cn('h-auto w-32 shrink-0', className)}
      style={style}
    >
      <D />
      <IAL />
    </svg>
  )
}

export function DialMark({ className, title = 'DIAL' }: { className?: string; title?: string }) {
  return (
    // Framed on the D's own outlines, plus half the stroke on every side.
    <svg
      viewBox="-5 -2 226 264"
      // An empty title makes it decoration, e.g. as a menu card's icon.
      {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}
      className={cn('h-auto w-10 shrink-0', className)}
    >
      <D />
    </svg>
  )
}

const DESCRIPTORS = {
  university: ['North South', 'University HCI'],
  lab: ['Design Inclusion', '& Access Lab'],
} as const

export type LockupDescriptor = keyof typeof DESCRIPTORS

/**
 * Wordmark, a hairline, and two lines of wide-tracked capitals. The descriptor
 * is set beside the mark rather than under it: under it, it shrank the letters.
 */
export function DialLockup({
  descriptor = 'lab',
  className,
  wordmarkClassName,
  textClassName,
}: {
  descriptor?: LockupDescriptor
  className?: string
  wordmarkClassName?: string
  textClassName?: string
}) {
  const [first, second] = DESCRIPTORS[descriptor]
  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <DialWordmark className={wordmarkClassName} title={`DIAL - ${first} ${second}`} />
      <span
        aria-hidden
        className={cn(
          'border-l border-border pl-3 text-[0.65rem] leading-[1.35] tracking-[0.16em] whitespace-nowrap text-muted-foreground uppercase',
          textClassName,
        )}
      >
        {first}
        <br />
        {second}
      </span>
    </span>
  )
}
