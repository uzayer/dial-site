import type { ReactNode } from 'react'

/** A small postage stamp, printed in one ink. It stays light in the dark theme, as paper does. */
export const Stamp = ({
  ink,
  cancelled,
  children,
}: {
  ink: string
  /** Postmarked: this is the page you are on. */
  cancelled?: boolean
  children: ReactNode
}) => (
  <span aria-hidden className="block shrink-0 drop-shadow-[0_1px_1.5px_var(--print-shadow)]">
    <span className="print-scalloped block p-1">
      <span
        className="light relative grid size-8 place-items-center overflow-hidden text-foreground"
        style={{ backgroundColor: `color-mix(in oklab, ${ink} 16%, var(--print))` }}
      >
        <span className="halftone absolute inset-0 opacity-25" style={{ color: ink }} />
        <span className="relative">{children}</span>
        {cancelled && (
          <svg
            viewBox="0 0 48 48"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.4}
            className="absolute -right-1.5 -bottom-1.5 size-6 -rotate-12 text-foreground/80"
          >
            <circle cx="24" cy="24" r="21" />
            <circle cx="24" cy="24" r="13.5" />
            <text
              x="24"
              y="27"
              textAnchor="middle"
              fill="currentColor"
              stroke="none"
              className="font-mono text-[8.5px] font-bold"
            >
              HERE
            </text>
          </svg>
        )}
      </span>
    </span>
  </span>
)
