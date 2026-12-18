/**
 * Rich text from Payload, flattened to the plain shapes DIAL's pages are laid out from.
 * Only headings and block boundaries survive; inline formatting is dropped.
 */

interface LexicalNode {
  type?: string
  tag?: string
  text?: string
  children?: LexicalNode[]
}

export type RichText = { root?: { children?: LexicalNode[] } } | null | undefined

/** One heading and what follows it, up to the next heading of its level. */
export type TextSection = {
  title: string
  /** Paragraphs before the first subheading. */
  paragraphs: string[]
  /** Each subheading, with the paragraphs under it. */
  items: { title: string; body: string }[]
}

const nodeText = (node: LexicalNode): string =>
  node.type === 'linebreak' ? '\n' : (node.text ?? (node.children ?? []).map(nodeText).join(''))

const textBlocks = (value: RichText) =>
  (value?.root?.children ?? [])
    .flatMap((node) => (node.type === 'list' ? (node.children ?? []) : [node]))
    .map((node) => ({ node, text: nodeText(node).trim() }))
    .filter(({ text }) => text)

/** The `## Heading` / paragraph string the prototype's views expect. */
export function lexicalToText(value: RichText): string | null {
  const blocks = textBlocks(value).map(({ node, text }) =>
    node.type === 'heading' ? `## ${text}` : text,
  )
  return blocks.length > 0 ? blocks.join('\n\n') : null
}

export const lexicalToParagraphs = (value: RichText): string[] =>
  textBlocks(value).map(({ text }) => text)

/**
 * LabInfo's About and Join Us texts, split into the sections their pages draw: a Heading 2
 * starts a section, a Heading 3 starts an item in it. Text before the first Heading 2 is left
 * out, since no section of the page would hold it.
 */
export function lexicalToSections(value: RichText): TextSection[] {
  const sections: TextSection[] = []
  for (const { node, text } of textBlocks(value)) {
    const section = sections.at(-1)
    const item = section?.items.at(-1)
    if (node.type === 'heading' && (node.tag === 'h1' || node.tag === 'h2')) {
      sections.push({ title: text, paragraphs: [], items: [] })
    } else if (node.type === 'heading') {
      section?.items.push({ title: text, body: '' })
    } else if (item) {
      item.body = item.body ? `${item.body} ${text}` : text
    } else {
      section?.paragraphs.push(text)
    }
  }
  return sections
}
