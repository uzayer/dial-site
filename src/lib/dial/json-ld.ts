import { serverUrl } from '@/config/server'
import type { LabInfo, Team } from '@/lib/dial/data'

/**
 * What search engines read about the Lab and its people (schema.org, as
 * JSON-LD). It repeats what the page shows and nothing else, and leaves out
 * people's email addresses, which only address harvesters would read here.
 */

const LAB_ID = `${serverUrl}/#lab`

/** The Lab as a research organisation. Goes on Home only. */
export function labJsonLd(lab: LabInfo) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ResearchOrganization',
    '@id': LAB_ID,
    name: lab.name,
    alternateName: lab.shortName,
    url: serverUrl,
    logo: `${serverUrl}/dial-logo.svg`,
    description: lab.intro ?? undefined,
    email: lab.email ?? undefined,
    address: lab.address ?? undefined,
    foundingDate: lab.foundedYear ? String(lab.foundedYear) : undefined,
    parentOrganization: { '@type': 'CollegeOrUniversity', name: lab.institution },
    sameAs: lab.socials?.map((social) => social.url),
  }
}

/** One person's page. `sameAs` is what tells them from others of the same name. */
export function personJsonLd(member: Team, lab: LabInfo) {
  const url = `${serverUrl}/people/${member.slug}`
  const alumni = member.roleGroup === 'alumni'
  const orcid = member.orcid ? `https://orcid.org/${member.orcid}` : null
  const sameAs = [...(orcid ? [orcid] : []), ...(member.socials ?? []).map((s) => s.url)]
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Person',
      '@id': `${url}#person`,
      name: member.name,
      url,
      image: member.photo ? new URL(member.photo, serverUrl).href : undefined,
      jobTitle: (alumni ? member.currentPosition : member.title) ?? undefined,
      description: member.bio ?? undefined,
      knowsAbout: member.researchInterests?.length ? member.researchInterests : undefined,
      // Alumni have left, and collaborators belong to their own institution.
      memberOf:
        alumni || member.roleGroup === 'collaborators'
          ? undefined
          : { '@type': 'ResearchOrganization', '@id': LAB_ID, name: lab.name, url: serverUrl },
      sameAs: sameAs.length > 0 ? sameAs : undefined,
    },
  }
}
