import {
  citationMetaToOther,
  labJsonLd,
  personJsonLd,
  publicationCitationMeta,
  publicationJsonLd,
  type JsonLd,
} from '@labkit/core/seo'

import { serverUrl } from '@/config/server'
import { getDial, type Dial } from '@/lib/dial/data/get'
import type { LabInfo, Publication, Team } from '@/lib/dial/data'

/**
 * What search engines read about DIAL's pages. LabKit's builders decide what is
 * said; these hand them DIAL's records in the shape of the Payload documents
 * they expect, with the related records filled in.
 */

type PublicationDoc = Parameters<typeof publicationCitationMeta>[0]
type PublicationJsonLdDoc = Parameters<typeof publicationJsonLd>[0]
type TeamDoc = Parameters<typeof personJsonLd>[0]
type LabInfoDoc = Parameters<typeof labJsonLd>[0]

function toPublicationDoc(pub: Publication, { getTeamMember, getVenue }: Dial) {
  return {
    ...pub,
    authors: pub.authors.map(({ teamMember, customAuthor }) => ({
      teamMember: teamMember ? getTeamMember(teamMember) : null,
      customAuthor,
    })),
    venue: pub.venue ? getVenue(pub.venue) : null,
    pdf: { type: 'link', link: pub.pdf?.link },
  }
}

/** The tags Google Scholar and Zotero read from a paper's page, for `Metadata.other`. */
export function scholarTags(pub: Publication, dial: Dial) {
  const doc = toPublicationDoc(pub, dial)
  return citationMetaToOther(
    publicationCitationMeta(doc as unknown as PublicationDoc, { siteUrl: serverUrl }),
  )
}

/** ScholarlyArticle JSON-LD for a paper's page. */
export function publicationStructuredData(pub: Publication, dial: Dial): JsonLd {
  const doc = toPublicationDoc(pub, dial)
  return publicationJsonLd(doc as unknown as PublicationJsonLdDoc, {
    siteUrl: serverUrl,
    url: `${serverUrl}/publications/${pub.id}`,
  })
}

/** Page title + description from a Research Theme's Payload record. */
export async function themeMetadata(slug: string, fallbackTitle: string) {
  const { getResearchThemeBySlug } = await getDial()
  const theme = getResearchThemeBySlug(slug)
  return {
    title: theme?.title ?? fallbackTitle,
    ...(theme?.shortDescription ? { description: theme.shortDescription } : {}),
  }
}

/** One person's page. Core leaves the email out unless asked. */
export function personStructuredData(member: Team, { getOrganization }: Dial): JsonLd {
  const alumni = member.roleGroup === 'alumni'
  const doc = {
    ...member,
    // An alum's title and affiliation are from their time here. Their position now is the
    // only one of the three that is still true.
    title: alumni ? member.currentPosition : member.title,
    affiliation: !alumni && member.affiliation ? getOrganization(member.affiliation) : null,
    affiliationLabel: alumni ? null : member.affiliationLabel,
    photo: { url: member.photo },
  }
  return personJsonLd(doc as unknown as TeamDoc, {
    siteUrl: serverUrl,
    url: `${serverUrl}/people/${member.slug}`,
  })
}

/** The Lab itself. Goes on Home only. */
export function labStructuredData(lab: LabInfo): JsonLd {
  const doc = {
    ...lab,
    description: lab.intro,
    logo: { url: '/dial-logo.svg' },
    location: { address: lab.address },
    parentOrganization: { name: lab.institution },
    foundingDate: lab.foundedYear ? `${lab.foundedYear}-01-01` : null,
  }
  return labJsonLd(doc as unknown as LabInfoDoc, { siteUrl: serverUrl })
}
