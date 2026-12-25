import type React from 'react'
import type { Page, Post } from '@/payload-types'

import { getCachedDocumentById } from '@/utilities/getDocument'
import { getCachedRedirects } from '@/utilities/getRedirects'
import { notFound, redirect } from 'next/navigation'

interface Props {
  disableNotFound?: boolean
  url: string
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function isSafeRedirectUrl(target: string): boolean {
  if (target.startsWith('/') && !target.startsWith('//') && !target.startsWith('/\\')) return true
  try {
    const parsed = new URL(target)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

/* This component helps us with SSR based dynamic redirects */
export const PayloadRedirects: React.FC<Props> = async ({ disableNotFound, url }) => {
  const slug = url.startsWith('/') ? url : `/${url}`

  const redirects = await getCachedRedirects()()

  const redirectItem =
    redirects.find((item) => item.from === slug) ||
    redirects.find((item) => safeDecode(item.from) === slug)

  if (redirectItem) {
    if (redirectItem.to?.url && isSafeRedirectUrl(redirectItem.to.url)) {
      redirect(redirectItem.to.url)
    }

    const reference = redirectItem.to?.reference
    const relationTo = reference?.relationTo
    let docSlug: string | null | undefined

    if (typeof reference?.value === 'string' && relationTo) {
      try {
        const document = (await getCachedDocumentById(relationTo, reference.value)()) as Page | Post
        docSlug = document?.slug
      } catch {
        docSlug = undefined
      }
    } else if (typeof reference?.value === 'object' && reference.value) {
      docSlug = reference.value.slug
    }

    if (docSlug && relationTo) {
      const prefix = relationTo !== 'pages' ? `/${relationTo}` : ''
      redirect(`${prefix}/${docSlug}`)
    }
  }

  if (disableNotFound) return null

  notFound()
}
