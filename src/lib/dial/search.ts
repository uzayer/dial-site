import type { NewsType } from '@/lib/dial/news'

export type SearchKind = 'theme' | 'person' | 'project' | 'publication' | 'award' | 'news'

/** One result: enough to find it, draw its mark and go to it. */
export interface SearchRecord {
  kind: SearchKind
  title: string
  href: string
  /** The line under the title. Searched too. */
  detail: string
  /** Words that find it but aren't shown. */
  terms?: string
  /** The Research Theme whose ink its mark prints in. */
  theme?: string
  newsType?: NewsType
  /** A person's slug, which keys their ink, and their portrait. */
  seed?: string
  photo?: string | null
}

/** Lowercase words without accents or punctuation. Combining marks stay: Bengali needs them. */
const normalize = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim()

/** A record with its text ready to search, so typing doesn't normalize it again. */
export interface Indexed<T> {
  record: T
  title: string
  all: string
}

export const indexRecords = <T extends { title: string; detail?: string; terms?: string }>(
  records: T[],
): Indexed<T>[] =>
  records.map((record) => ({
    record,
    title: ` ${normalize(record.title)}`,
    all: ` ${normalize([record.title, record.detail, record.terms].filter(Boolean).join(' '))}`,
  }))

/**
 * Records holding every word of the query, best first, ties in their own order.
 * A word counts from its start; inside a title, three letters or more also
 * count from the middle ("health" finds "mHealth"). Not fuzzy: over a couple
 * of hundred long titles, scattered letters match almost anything.
 */
export function searchIndex<T>(index: Indexed<T>[], query: string): { record: T; rank: number }[] {
  const phrase = normalize(query)
  if (!phrase) return []
  const words = phrase.split(' ')

  const rankOf = ({ title, all }: Indexed<T>): number | null => {
    if (title.startsWith(` ${phrase}`)) return 0
    if (words.every((word) => title.includes(` ${word}`))) return 1
    if (words.every((word) => all.includes(` ${word}`))) return 2
    if (
      words.every((word) => all.includes(` ${word}`) || (word.length > 2 && title.includes(word)))
    )
      return 3
    return null
  }

  return index
    .flatMap((item) => {
      const rank = rankOf(item)
      return rank === null ? [] : [{ record: item.record, rank }]
    })
    .sort((a, b) => a.rank - b.rank)
}
