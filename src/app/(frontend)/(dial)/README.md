# DIAL frontend

DIAL's public site, built on LabKit (`labkit/`, a git submodule; see LabKit's ADR-0003).

## Data

`src/lib/dial/data/index.ts` and `views.ts` are factories over one corpus load. Don't split them into per-query fetches without a measured need. The load is cached across requests under the `dial` tag, and pages are cached (ISR) with it. Payload hooks in `src/plugins/revalidateDial.ts` expire both when a record changes, so a collection or global the loader starts reading must be added to that plugin's list. Citations (ACM by default, plus APA and BibTeX) are generated server-side with citation-js in `src/lib/dial/cite.ts`, using a vendored ACM CSL. Hand-written `citationText` isn't shown. List rows fetch `/publications/<id>/cite` lazily.

Every query in `load.ts` names its own sort. Core's `defaultSort` is for the admin's lists and can change with a LabKit bump.

## Text from Payload

`src/lib/dial/data/rich-text.ts` flattens rich text into the shapes these pages draw. Text is placed by position, so moving a heading moves it on the page, and a section whose text is gone isn't drawn.

- **About and Join Us** (Lab Info): each Heading 2 is a section, in the page's order, and each Heading 3 an item in it. Milestones are written `2017 · Title`. The application's subject is the paragraph starting `Subject line:`.
- **Research theme text**: paragraph 1 is the header's description, 2 the question in plain words, 3 onwards why it matters. A last paragraph ending `— source` is the margin note.
- **Home**: the title is Lab Info's name, which opens out of its initials under a marker (`LabName`; replayed on each scroll down to it), and the intro is Lab Info's. Lab Info's headline is About's title, not Home's. The opening's words are written in `research-scroll-hero.tsx`: name only groups of people a project in the records backs. The sentence about partners is written in `partner-sentence.tsx`; Lab Info's home partners supply only its logos.
- **Home's projects** are every project switched to "On the home page" in the dashboard; one with an award comes first.
- **About's funders and collaborators** come from the Grant records and Lab Info's collaborators.

## Design rules

- A hovered control gets at most one word/edge signal (squiggle on short display links, `.margin-rule` / `.pub-row-rule` on long titles, dense lists and accordions, `.ink-link` / `.ink-link-quiet` / `.chip-label` on inline, metadata, footer and pill labels, `.ink-highlight-hover` on handwritten Snapshot captions, or `.riso-press` off-register ink shadow on primary CTAs) and one mark signal (`.mark-lift` or directional arrow motion).
- Hover backgrounds never darken, and flag green (`--brand`) is reserved strictly for live/ongoing/active states, never hover. Hover styles apply only under `(hover: hover) and (pointer: fine)`, which also stops an iOS long-press painting the squiggle solid.
- The squiggle marks links only, never page titles.
- The megamenu opens instantly: a 75ms intent delay and no animation. Each name on the bar links to its page, and a section that is one page (Projects, People, Join us) has no panel. A panel is an index card: a stamp on each line, a dotted line to its count, a postmark on the page you are on. Every page sits under one name only. The footer uses the same groups, with Join under People, and is the only place that links the design system.
- Search (⌘K, Ctrl K off Apple) is cmdk in a centred index card and opens instantly, like the megamenu. Every result carries a mark: a stamp, or a person's face. Its records come from `searchRecords()` through `/search-index.json`, fetched when it first opens; its pages are listed in `search-dialog.tsx`, so a new page is added there too, and to `sitemap.ts`.
- Home's section headings are plain names (Projects, Research), never slogans: the opening and intro are the only place it states the mission. Below the title its serif has three sizes, and an item's title is never larger than its section's heading.
- `sectionSpacing` (`py-12 md:py-16`) is the only section rhythm. The first section under a header uses `pt-0`.
- The home scroll hero's root is `overflow-clip`.
- A photo of the lab is a `Snapshot`: taped, uncropped, captioned with its News entry's own title and linked to that entry. On hover only its handwritten caption takes the highlighter swipe (`.ink-highlight-hover`); a taped photo never moves. Pages name entries by slug through `snapshots()`; no photo appears on two pages (News aside).
- A project's photo on Home takes one of the five `PhotoFrame`s, in turn down the list, and crops to the focal point set on its Media record. The frames are DIAL's look, so they stay in this repo: no dashboard field, nothing in LabKit.
- A person's title shows wherever the Lab speaks about them (`creditedName()`), and never in a paper's author list, byline or citation, or on an award given for a paper. In written content, write "Dr. Nova Ahmed" in full.
- The reference is `/design-system`.
- UI is shadcn `base-nova` on Base UI. cmdk, Vaul, Sonner, React Day Picker and the charts stay independent libraries.
