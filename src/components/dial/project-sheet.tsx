'use client'

import Link from 'next/link'
import { useState } from 'react'

import { OptionalImage } from '@/components/dial/optional-image'
import { PersonFaces } from '@/components/dial/person-chip'
import { FRAME_ROOM, PhotoFrame, type PhotoFrameName } from '@/components/dial/photo-frame'
import {
  AwardPill,
  PublicationCount,
  StatusLabel,
  type ProjectEntry,
} from '@/components/dial/project-index'
import { cn } from '@/lib/utils'

export interface ProjectSheetEntry extends ProjectEntry {
  photo: {
    src: string
    /** Width over height, or null when the record doesn't say. */
    ratio: number | null
    /** The focal point set on the Media record, as an `object-position`. */
    focus: string
  } | null
}

// In turn down the page, so two neighbours are never stuck in the same way.
const FRAMES: PhotoFrameName[] = ['corners', 'clip', 'old-print', 'card', 'instant']
const PLACES = ['justify-start', 'justify-center', 'justify-end']

/** A photo keeps its own shape between these; past them it is cropped to its focal point. */
const RATIO = { min: 1.5, max: 2.5 }

/**
 * A project's photo in its frame, or its printed letter when it has none.
 * `fit` fills the height of its container at the photo's own shape; otherwise
 * it fills the width.
 */
const ProjectPhoto = ({
  project,
  frame,
  fit = false,
}: {
  project: ProjectSheetEntry
  frame: PhotoFrameName
  fit?: boolean
}) => {
  const { photo } = project
  const ratio = Math.min(Math.max(photo?.ratio ?? RATIO.min, RATIO.min), RATIO.max)
  const height = `(100cqh - ${photo ? FRAME_ROOM[frame] : '0rem'})`
  const box = {
    className: cn('relative block w-full', !fit && 'aspect-5/4 md:aspect-5/2'),
    style: {
      '--focus': photo?.focus,
      ...(fit && {
        height: `calc${height}`,
        width: `min(100cqw - 2rem, ${height} * ${ratio})`,
      }),
    } as React.CSSProperties,
  }
  const letter = (
    <span
      aria-hidden
      className="sticker bg-brand/12 text-brand relative grid h-full w-full place-items-center overflow-hidden rounded-md"
    >
      <span className="halftone absolute inset-0 opacity-25" />
      <span className="font-display text-8xl leading-none select-none">
        {[...(project.localName ?? project.title).trim()][0]}
      </span>
    </span>
  )
  if (!photo) return <span {...box}>{letter}</span>
  return (
    <PhotoFrame name={frame}>
      <span {...box}>
        <OptionalImage
          src={photo.src}
          // The title beside it names the project.
          alt=""
          sizes={fit ? '(max-width: 1279px) 46vw, 590px' : '100vw'}
          frameClassName="h-full rounded-[2px]"
          className="h-full object-cover object-(--focus)"
          fallback={letter}
        />
      </span>
    </PhotoFrame>
  )
}

// A pointer and a wide screen get the photos in a column of their own, where
// pointing at a project fades the others. Everyone else, a touch tablet
// included, gets each photo above its project's name.
const besideOnly = 'hidden [@media(hover:hover)_and_(min-width:64rem)]:flex'
const aboveOnly = '[@media(hover:hover)_and_(min-width:64rem)]:hidden'

/** Home's projects: names down one side, their photos stuck in down the other. */
export const ProjectSheet = ({ projects }: { projects: ProjectSheetEntry[] }) => {
  const [active, setActive] = useState<number | null>(null)
  return (
    <ul
      className="divide-y divide-border border-t border-border [@media(hover:hover)_and_(min-width:64rem)]:w-[calc(50%-1.5rem)]"
      onPointerLeave={() => setActive(null)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setActive(null)
      }}
    >
      {projects.map((project, i) => {
        const frame = FRAMES[i % FRAMES.length]
        return (
          <li key={project.id} className="relative">
            <Link
              href={`/projects/${project.slug}`}
              onPointerEnter={(event) => event.pointerType === 'mouse' && setActive(i)}
              onFocus={() => setActive(i)}
              className="group ease-snappy relative block py-7 transition-[scale] duration-150 active:scale-[0.99] motion-reduce:active:scale-100"
            >
              <span aria-hidden className="margin-rule inset-y-7 -left-3 md:-left-5" />
              <div className={cn('mb-6', aboveOnly)}>
                <ProjectPhoto project={project} frame={frame} />
              </div>
              {/* Level with the name on its right; on a phone, above it, where a
                  long name leaves no room beside it. */}
              <div className="flex flex-col items-start gap-1 md:flex-row-reverse md:justify-between md:gap-3">
                <span className="shrink-0 text-sm md:mt-2">
                  <StatusLabel status={project.status} />
                </span>
                {/* No squiggle: the photo is already the answer to the pointer.
                    Smaller than the section's own heading, so the page's order
                    of sizes is also its order of importance. */}
                <h3
                  lang={project.localName ? 'bn' : undefined}
                  className="font-display text-2xl leading-tight text-balance md:text-3xl"
                >
                  {project.localName ?? project.title}
                </h3>
              </div>
              {project.localName && (
                <p className="mt-1 text-sm text-muted-foreground">{project.title}</p>
              )}
              <p className="mt-3 max-w-prose text-pretty text-muted-foreground">
                {project.abstract}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-muted-foreground">
                {project.leadResearcher && (
                  <span className="flex items-center gap-2.5">
                    <PersonFaces people={project.team} max={3} />
                    <span>
                      Led by <span className="text-foreground">{project.leadResearcher}</span>
                    </span>
                  </span>
                )}
                {project.publicationCount > 0 && (
                  <PublicationCount count={project.publicationCount} />
                )}
                {project.award && <AwardPill title={project.award.title} />}
              </div>
            </Link>
            <div
              aria-hidden
              className={cn(
                besideOnly,
                'ease-snappy pointer-events-none absolute inset-y-3 left-[calc(100%+3rem)] w-full items-center transition-opacity duration-200 [container-type:size]',
                PLACES[i % PLACES.length],
                active !== null && active !== i && 'opacity-35',
              )}
            >
              <ProjectPhoto project={project} frame={frame} fit />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
