import Link from 'next/link'

import { Tape } from '@/components/dial/marks'
import { OptionalImage } from '@/components/dial/optional-image'
import { cn } from '@/lib/utils'

/** A photograph from a News record, which is where the Lab files its pictures. */
export interface SnapshotPhoto {
  /** The entry the photo belongs to: `/news/<slug>`. */
  slug: string
  /** The entry's own title. It says what the picture is, so nobody invents it. */
  caption: string
  src: string
  alt: string
  /** The photo's natural shape, so a group photo is never cropped. */
  width: number
  height: number
}

/**
 * A picture of the lab, taped onto a card as into a notebook, with its name
 * written under it. It links to the News entry that tells the rest.
 *
 * Hovered, only the caption answers. The photo is taped down, so it stays put:
 * the mark lift is for small loose marks, and at this size it swung the photo,
 * tape and all, over its own caption.
 */
export function Snapshot({
  photo,
  sizes,
  className,
}: {
  photo: SnapshotPhoto
  /** The photo's rendered width, as an `<img sizes>` value. */
  sizes: string
  className?: string
}) {
  return (
    <Link
      href={`/news/${photo.slug}`}
      className={cn(
        'group ease-snappy relative block rounded-md border border-border bg-muted/40 p-3 transition-transform duration-150 active:scale-[0.98]',
        className,
      )}
    >
      <span aria-hidden className="halftone absolute inset-0 rounded-[inherit] opacity-[0.07]" />
      <div className="relative">
        <OptionalImage
          src={photo.src}
          // The caption below names the link; the same words twice would be read twice.
          alt={photo.alt === photo.caption ? '' : photo.alt}
          sizes={sizes}
          width={photo.width}
          height={photo.height}
          overlay={<Tape />}
          frameClassName="rounded-sm shadow-[0_1px_0_0_var(--paper-line),0_12px_28px_-18px_rgba(0,0,0,0.45)]"
          className="h-auto"
          aspectRatio={photo.width / photo.height}
        />
      </div>
      <span className="font-hand text-ink mt-3 mr-7 block text-xl leading-tight text-balance">
        <span className="ink-highlight-hover">{photo.caption}</span>
      </span>
    </Link>
  )
}

/**
 * Three snapshots side by side, hung at different heights. On a phone they
 * are a strip to swipe, with the next one showing at the edge.
 */
export function SnapshotStrip({
  photos,
  className,
}: {
  photos: SnapshotPhoto[]
  className?: string
}) {
  if (photos.length === 0) return null
  return (
    <ul
      className={cn(
        // The padding makes room for the tape, which a scroller would cut off.
        '-mx-8 flex snap-x snap-mandatory scroll-px-8 items-start gap-5 overflow-x-auto px-8 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        'md:mx-0 md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:px-0',
        className,
      )}
    >
      {photos.map((photo) => (
        <li
          key={photo.slug}
          className="w-[76vw] max-w-80 shrink-0 snap-start md:w-auto md:max-w-none md:nth-[3n+2]:mt-12"
        >
          <Snapshot photo={photo} sizes="(max-width: 767px) 72vw, 23rem" />
        </li>
      ))}
    </ul>
  )
}
