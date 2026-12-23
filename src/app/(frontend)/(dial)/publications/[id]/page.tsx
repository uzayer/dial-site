import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/dial/json-ld'
import { PublicationPost } from '@/components/dial/publication-post'
import { getDial } from '@/lib/dial/data/get'
import { publicationStructuredData, scholarTags } from '@/lib/dial/seo'

type Props = { params: Promise<{ id: string }> }

// None at build: each page renders on its first request and is then cached
// like the rest of the site, until its records change (see ../../layout.tsx).
export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: Props) {
  const dial = await getDial()
  const { getPublication, citationsFor } = dial
  const { id } = await params
  const pub = getPublication(id)
  if (!pub) return {}
  return {
    title: pub.title,
    // The abstract is the paper's own summary; nothing is written for SEO.
    // Without one, the reference itself says who, where, and when.
    description: pub.abstract ?? citationsFor(pub).acm,
    other: scholarTags(pub, dial),
  }
}

export default async function PublicationDetailPage({ params }: Props) {
  const dial = await getDial()
  const { getPublication, toPublicationPost } = dial
  const { id } = await params
  const pub = getPublication(id)
  if (!pub) notFound()
  return (
    <>
      <JsonLd data={publicationStructuredData(pub, dial)} />
      <PublicationPost pub={toPublicationPost(pub)} />
    </>
  )
}
