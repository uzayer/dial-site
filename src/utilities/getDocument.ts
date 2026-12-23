import type { Config } from '@/payload-types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'

type Collection = keyof Config['collections']

async function getDocument(collection: Collection, slug: string, depth = 0) {
  const payload = await getPayload({ config: configPromise })

  const page = await payload.find({
    collection,
    depth,
    where: {
      slug: {
        equals: slug,
      },
    },
    overrideAccess: false,
  })

  return page.docs[0]
}

async function getDocumentById(collection: Collection, id: string, depth = 0) {
  const payload = await getPayload({ config: configPromise })

  return payload.findByID({
    collection,
    id,
    depth,
    overrideAccess: false,
  })
}

const deploymentKey = process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA ?? ''

/**
 * Returns a unstable_cache function mapped with the cache tag for the slug
 */
export const getCachedDocument = (collection: Collection, slug: string) =>
  unstable_cache(async () => getDocument(collection, slug), [collection, slug, deploymentKey], {
    tags: [`${collection}_${slug}`],
    revalidate: 3600,
  })

export const getCachedDocumentById = (collection: Collection, id: string) =>
  unstable_cache(
    async () => getDocumentById(collection, id),
    [collection, 'id', id, deploymentKey],
    {
      tags: [`${collection}_id_${id}`],
      revalidate: 3600,
    },
  )
