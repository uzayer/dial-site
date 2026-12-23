'use client'

import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from 'react'

/**
 * The lab's name as Home's title. It arrives as its initials, "DIAL"; a marker
 * marks them, then drags the full name open. Every word unrolls while whatever
 * follows it is carried along by exactly as much, so the name stays one solid
 * run. Where the name wraps, the letters first drop to their own lines and each
 * line is marked and opened there.
 *
 * The words always hold their final layout and only transforms and clips move,
 * so nothing around the title shifts. The states and timings are in globals.css
 * (`.lab-name`). Without JavaScript the name is plain text, and with reduced
 * motion it is simply there, marked.
 */

interface Box {
  x: number
  y: number
  w: number
  h: number
}

interface Measured {
  words: Box[]
  /** Width of each word's initial, 0 for a word like "and" that has none. */
  initials: number[]
}

type Vars = CSSProperties & Record<`--${string}`, string>

const hasInitial = (word: string) => /^\p{Lu}/u.test(word)
const sum = (widths: number[]) => widths.reduce((total, w) => total + w, 0)
const sameLine = (a: Box, b: Box) => Math.abs(a.y - b.y) < a.h / 2

// How far the marker runs past the letters, in line heights.
const BLEED = 0.16

/**
 * One marker stroke, drawn in real pixels so its edges keep their grain at any
 * length: slanted ends, edges that wander a little, and a wetter streak where
 * the nib overlapped.
 */
const MarkerStroke = ({
  line,
  seed,
  className,
  style,
}: {
  line: Box
  seed: number
  className: string
  style: Vars
}) => {
  const pad = line.h * BLEED
  const w = line.w + pad * 2
  const h = line.h * 0.8
  const lean = h * 0.14
  const steps = Math.max(2, Math.round(w / 90))
  const wander = (i: number, k: number) => Math.sin(i * 1.9 + seed * 2.3 + k) * h * 0.022
  const n = (value: number) => value.toFixed(1)
  const edge = (from: number, to: number, y: number, k: number) =>
    Array.from({ length: steps }, (_, i) => {
      const at = (step: number) => from + ((to - from) * step) / steps
      return `Q${n(at(i + 0.5))} ${n(y + wander(i + 1, k) * 1.6)} ${n(at(i + 1))} ${n(y + wander(i + 2, k))}`
    }).join('')
  return (
    <svg
      aria-hidden
      width={w}
      height={h}
      className={className}
      style={{ left: line.x - pad, top: line.y + line.h * 0.13, ...style }}
    >
      <path
        d={`M${n(lean)} ${n(h * 0.05)}${edge(lean, w, h * 0.05, 0)}L${n(w - lean)} ${n(h * 0.95)}${edge(w - lean, 0, h * 0.95, 2)}Z`}
      />
      <path
        opacity={0.35}
        d={`M${n(lean * 0.5)} ${n(h * 0.6)}${edge(lean * 0.5, w - lean * 0.6, h * 0.6, 4)}L${n(w - lean * 0.8)} ${n(h * 0.76)}${edge(w - lean * 0.8, lean * 0.3, h * 0.76, 5)}Z`}
      />
    </svg>
  )
}

export const LabName = ({ name }: { name: string }) => {
  const ref = useRef<HTMLSpanElement>(null)
  const [{ words: boxes, initials }, setMeasured] = useState<Measured>({ words: [], initials: [] })

  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    let active = true
    // Offsets, not client rects: they ignore the transforms being animated.
    const measure = () => {
      if (!active) return
      const words = [...root.querySelectorAll<HTMLElement>('[data-word]')]
      setMeasured({
        words: words.map((el) => ({
          x: el.offsetLeft,
          y: el.offsetTop,
          w: el.offsetWidth,
          h: el.offsetHeight,
        })),
        initials: words.map(
          (el) => el.querySelector<HTMLElement>('[data-initial]')?.offsetWidth ?? 0,
        ),
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    void document.fonts.ready.then(measure)
    return () => {
      active = false
      observer.disconnect()
    }
  }, [name])

  /**
   * Plays once the title's foot has risen past 60% of the window, and resets
   * only when the title has dropped fully off the bottom. So it plays on every
   * trip down to it, the reset is never seen, and small scrolls while reading
   * do nothing.
   */
  useEffect(() => {
    const root = ref.current
    if (!root) return
    let raf = 0
    const check = () => {
      raf = 0
      const { top, bottom } = root.getBoundingClientRect()
      if (bottom <= innerHeight * 0.6) root.setAttribute('data-play', '')
      else if (top >= innerHeight) root.removeAttribute('data-play')
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(check)
    }
    check()
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
    return () => {
      if (raf) cancelAnimationFrame(raf)
      removeEventListener('scroll', schedule)
      removeEventListener('resize', schedule)
    }
  }, [])

  const words = name.split(' ')
  const lineStarts = boxes.flatMap((box, i) => (i === 0 || !sameLine(boxes[i - 1], box) ? [i] : []))
  const wrapped = lineStarts.length > 1
  const lines = lineStarts.map((start, i) => {
    const end = lineStarts[i + 1] ?? boxes.length
    const from = boxes[start]
    const last = boxes[end - 1]
    return {
      box: { ...from, w: last.x + last.w - from.x },
      // Where the marker stops once it has marked the line's initials.
      marked: sum(initials.slice(start, end)) + from.h * BLEED * 2,
    }
  })
  const places = boxes.map((box, i) => {
    const start = lineStarts.findLast((s) => s <= i) ?? 0
    // Where the word waits, closed up on its own line, and before that in "DIAL".
    const closed = boxes[start].x + sum(initials.slice(start, i))
    return {
      carry: closed - box.x,
      dropX: boxes[0].x + sum(initials.slice(0, i)) - closed,
      dropY: boxes[0].y - box.y,
    }
  })

  return (
    // Keep the real text intact for screen readers while the visual letters
    // are split into animated boxes.
    <span ref={ref} className="lab-name" data-wrapped={wrapped ? '' : undefined}>
      <span className="sr-only">{name}</span>
      <span aria-hidden="true">
        {lines.map(({ box, marked }, i) => (
          <span key={i}>
            {/* The same stroke twice: the first marks the initials, the second
                takes over from exactly there and pulls. */}
            {['lab-name-mark', 'lab-name-pull'].map((className) => (
              <MarkerStroke
                key={className}
                line={box}
                seed={i}
                className={className}
                style={{ '--marked': `${marked}px` }}
              />
            ))}
          </span>
        ))}
        {words.map((word, i) => {
          const place = places[i] ?? { carry: 0, dropX: 0, dropY: 0 }
          const initial = hasInitial(word)
          return (
            <span key={i}>
              {i > 0 && ' '}
              <span
                data-word
                className="lab-name-drop"
                style={{ '--x': `${place.dropX}px`, '--y': `${place.dropY}px` } as Vars}
              >
                <span className="lab-name-carry" style={{ '--x': `${place.carry}px` } as Vars}>
                  {initial && (
                    <span data-initial className="inline-block">
                      {word[0]}
                    </span>
                  )}
                  <span className="lab-name-unroll">{initial ? word.slice(1) : word}</span>
                </span>
              </span>
            </span>
          )
        })}
      </span>
    </span>
  )
}
