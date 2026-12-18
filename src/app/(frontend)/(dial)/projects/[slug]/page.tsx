import { notFound } from 'next/navigation'

import { ProjectPost } from '@/components/dial/project-post'
import { getDial } from '@/lib/dial/data/get'

type Props = { params: Promise<{ slug: string }> }

// None at build: each page renders on its first request and is then cached
// like the rest of the site, until its records change (see ../../layout.tsx).
export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: Props) {
  const { getProjectBySlug } = await getDial()
  const { slug } = await params
  const project = getProjectBySlug(slug)
  if (!project) return {}
  const { seo } = project
  return {
    title: seo?.title ?? project.title,
    description: seo?.description ?? project.abstract ?? undefined,
    // Only when one is chosen: the route's own opengraph-image is used otherwise.
    ...(seo?.image && { openGraph: { images: [seo.image] } }),
  }
}

export default async function ProjectDetailPage({ params }: Props) {
  const { getProjectBySlug, toProjectPost } = await getDial()
  const { slug } = await params
  const project = getProjectBySlug(slug)
  if (!project) notFound()
  return <ProjectPost project={toProjectPost(project)} />
}
