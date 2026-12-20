import { Tape } from '@/components/dial/marks'

/** The ways a photo gets stuck into the notebook. */
export type PhotoFrameName = 'card' | 'corners' | 'clip' | 'instant' | 'old-print'

/** The height each frame adds round its photo, for a photo that has to fit a given height. */
export const FRAME_ROOM: Record<PhotoFrameName, string> = {
  card: '1.625rem',
  corners: '0.5rem',
  clip: '1.75rem',
  instant: '3.25rem',
  'old-print': '1.5rem',
}

const PaperClip = () => (
  <svg
    aria-hidden
    viewBox="0 0 24 60"
    className="absolute -top-4 left-[12%] z-10 h-15 w-6 rotate-3 text-foreground/60 drop-shadow-[1px_2px_1px_var(--print-shadow)]"
  >
    <path
      d="M8.5 19v23a3.5 3.5 0 0 0 7 0V10.5a6 6 0 0 0-12 0V46a8.5 8.5 0 0 0 17 0V17"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
    />
  </svg>
)

/**
 * A photo stuck into the notebook one of five ways. `children` is the photo,
 * which sets the size. The tilt is how it was stuck down, so it never moves.
 * The taped card is the one a `Snapshot` and a portrait always use.
 */
export const PhotoFrame = ({
  name,
  children,
}: {
  name: PhotoFrameName
  children: React.ReactNode
}) => {
  switch (name) {
    case 'card':
      return (
        <span className="relative block rounded-md border border-border bg-muted/40 p-3">
          <span
            aria-hidden
            className="halftone absolute inset-0 rounded-[inherit] opacity-[0.07]"
          />
          <span className="relative block">
            <Tape />
            {children}
          </span>
        </span>
      )
    case 'corners':
      return (
        <span className="relative m-1 block">
          <span aria-hidden className="photo-corner -top-1 -left-1" />
          <span aria-hidden className="photo-corner -top-1 -right-1 rotate-90" />
          <span aria-hidden className="photo-corner -right-1 -bottom-1 rotate-180" />
          <span aria-hidden className="photo-corner -bottom-1 -left-1 -rotate-90" />
          {children}
        </span>
      )
    case 'clip':
      return (
        <span className="relative mt-3 block rotate-[0.8deg]">
          <PaperClip />
          <span className="print-paper block rounded-[2px] p-2">{children}</span>
        </span>
      )
    case 'instant':
      return (
        <span className="relative block -rotate-[1.2deg]">
          <span
            aria-hidden
            className="tape top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-2"
          />
          <span className="print-paper block rounded-[3px] px-2.5 pt-2.5 pb-9">{children}</span>
        </span>
      )
    case 'old-print':
      return (
        <span className="relative block rotate-[0.5deg] drop-shadow-[0_5px_7px_var(--print-shadow)]">
          <span className="print-scalloped block p-3">{children}</span>
        </span>
      )
  }
}
