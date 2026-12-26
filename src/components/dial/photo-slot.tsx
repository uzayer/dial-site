import { CropMarks, Tape } from '@/components/dial/marks'
import { OptionalImage } from '@/components/dial/optional-image'
import { RisoArt, type RisoVariant } from '@/components/dial/riso'
import { cn } from '@/lib/utils'

/**
 * A place where a photograph belongs.
 *
 * With no photograph it renders nothing. It used to print a riso composition
 * at the photo's full size, and to a visitor a page of those reads as pictures
 * that failed to load. A photo that does fail falls back to that drawing
 * rather than to a broken frame. No stock imagery: it would read as the Lab's
 * own work.
 *
 * `caption` describes the slot, never the picture - no invented captions about
 * events that may not be what the photograph shows.
 */
export function PhotoSlot({
  src,
  alt,
  art = 'field',
  caption,
  aspect = 'aspect-4/3',
  taped = true,
  priority = false,
  sizes,
  className,
}: {
  src?: string | null
  alt: string
  art?: RisoVariant
  caption?: string
  aspect?: string
  /** Photographs are taped down; the fallback print sits flat on the page. */
  taped?: boolean
  /** Load eagerly at high priority when the photo is above the fold. */
  priority?: boolean
  /**
   * The photo's rendered width, as an `<img sizes>` value. The frame takes its
   * width from the layout, so the photo can be a resized copy (see
   * OptionalImage) without moving anything.
   */
  sizes?: string
  className?: string
}) {
  if (!src) return null

  const art_ = (
    <span
      className={cn(
        'relative grid w-full place-items-center overflow-hidden rounded-md border border-border bg-muted/40',
        aspect,
      )}
    >
      <CropMarks className="text-ink/45" />
      <span aria-hidden className="halftone absolute inset-0 opacity-[0.08]" />
      <RisoArt variant={art} className="size-[72%]" />
    </span>
  )

  return (
    <figure className={cn('flex flex-col gap-2', className)}>
      <span className="relative block">
        {/* `tape` is the strip itself, absolutely placed over the corner - it
              is not a wrapper, and using it as one collapses the frame. It is
              passed as `overlay` rather than rendered here as a sibling so that
              a photograph which fails to load takes its tape down with it:
              photographs are taped, printed compositions sit flat. */}
        <OptionalImage
          src={src}
          alt={alt}
          priority={priority}
          overlay={taped ? <Tape /> : null}
          frameClassName={cn('w-full rounded-md', aspect)}
          sizes={sizes}
          className="h-full w-full object-cover"
          fallback={art_}
        />
      </span>
      {caption && <figcaption className="text-xs text-muted-foreground">{caption}</figcaption>}
    </figure>
  )
}
