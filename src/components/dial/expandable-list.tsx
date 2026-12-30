'use client'

import { useId, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronDown } from 'lucide-react'

import { cn } from '@/lib/utils'

export interface ExpandableItem {
  title: string
  body: string
}

/**
 * A stack of paper cards where one opens at a time: the open card grows to
 * its height, its corners round off, and its text blurs in. The mechanic is
 * skiper-ui's Skiper103, restyled as paper rather than glass.
 *
 * Occasional-use content only (a page's "why" list, not a navigation surface).
 */
export function ExpandableList({
  items,
  defaultOpen = 0,
  className,
}: {
  items: ExpandableItem[]
  /** Index open on arrival, or null for all closed. */
  defaultOpen?: number | null
  className?: string
}) {
  const [active, setActive] = useState<number | null>(defaultOpen)
  const reduceMotion = useReducedMotion()
  const baseId = useId()
  const transition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.25, ease: [0.23, 1, 0.32, 1] as const }

  return (
    <ul className={cn('flex flex-col', className)}>
      {items.map((item, i) => {
        const open = active === i
        const triggerId = `${baseId}-trigger-${i}`
        const panelId = `${baseId}-panel-${i}`
        // The open card and its neighbours round off, so the stack reads as
        // cards rather than one ruled block.
        const roundTop = i === 0 || open || (active !== null && i === active + 1)
        const roundBottom = i === items.length - 1 || open || (active !== null && i === active - 1)
        return (
          <motion.li
            key={item.title}
            initial={false}
            animate={{
              marginBlock: open ? 8 : 0,
              borderTopLeftRadius: roundTop ? 18 : 2,
              borderTopRightRadius: roundTop ? 18 : 2,
              borderBottomLeftRadius: roundBottom ? 18 : 2,
              borderBottomRightRadius: roundBottom ? 18 : 2,
            }}
            transition={transition}
            className="border-paper-line overflow-hidden border bg-card"
          >
            <button
              id={triggerId}
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setActive(open ? null : i)}
              className="group relative flex w-full cursor-pointer items-center gap-4 px-5 py-4 text-left"
            >
              <span aria-hidden className="margin-rule inset-y-3 left-0" />
              <span className="font-hand text-ink text-xl tabular-nums">{i + 1}</span>
              <span className="font-display flex-1 text-xl leading-snug">{item.title}</span>
              <ChevronDown
                aria-hidden
                className={cn(
                  'ease-snappy size-4 shrink-0 text-muted-foreground transition-[transform,color] duration-200 group-hover:text-foreground motion-reduce:transition-none',
                  open && 'rotate-180 text-foreground',
                )}
              />
            </button>

            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  key="body"
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  initial={
                    reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0, filter: 'blur(2px)' }
                  }
                  animate={
                    reduceMotion
                      ? { opacity: 1 }
                      : { height: 'auto', opacity: 1, filter: 'blur(0px)' }
                  }
                  exit={
                    reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0, filter: 'blur(2px)' }
                  }
                  transition={transition}
                >
                  <p className="px-5 pb-5 pl-14 text-pretty text-muted-foreground">{item.body}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.li>
        )
      })}
    </ul>
  )
}
