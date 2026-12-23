import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { Contact1 } from '@/components/dial/contact1'
import { getDial } from '@/lib/dial/data/get'
import { DIAL_CACHE_TAG } from '@/lib/dial/data/tag'

/**
 * The Payload Form the contact page submits to, created once by the Operator
 * in Admin → Forms with this title and `name`, `email`, `message` fields.
 */
const CONTACT_FORM_TITLE = 'Contact'
const deploymentKey = process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA ?? ''

const contactFormId = unstable_cache(
  async (): Promise<string | null> => {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'forms',
      where: { title: { equals: CONTACT_FORM_TITLE } },
      limit: 1,
      depth: 0,
      overrideAccess: false,
      select: {},
    })
    return docs[0]?.id ?? null
  },
  ['dial-contact-form-id', deploymentKey],
  { tags: [DIAL_CACHE_TAG], revalidate: 3600 },
)

export const metadata = {
  title: 'Contact',
  description: 'Get in touch with the DIAL lab for collaboration, media, and general enquiries.',
}

export default async function ContactPage() {
  const [{ labInfo, director, snapshots }, formId] = await Promise.all([getDial(), contactFormId()])
  const pi = director()
  return (
    <Contact1
      formId={formId}
      photo={snapshots('discussion-on-design-2019')[0]}
      email={labInfo.email ?? ''}
      address={labInfo.address ?? labInfo.institution}
      scholarUrl={pi?.socials?.find((s) => s.platform === 'google-scholar')?.url}
    />
  )
}
