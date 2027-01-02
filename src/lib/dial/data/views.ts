/**
 * Record → view-model mappers: the small, page-shaped layer the Payload port
 * will keep. Each function turns records (./index.ts) into the flat props a
 * component already expects, so porting a page means replacing the record
 * source, not the component. Server-side only; pages pass the results down.
 */
import type { Alumni } from '@/components/dial/alumni-grid'
import type { AwardListItem } from '@/components/dial/award-list'
import type { Award as AwardRow, AwardCategory } from '@/components/dial/awards-filter-table'
import type { ResearchProject } from '@/components/dial/feature295'
import type { MemberProfileData, Social } from '@/components/dial/member-profile'
import type { NavData } from '@/components/dial/navbar4'
import type { NewsPostData } from '@/components/dial/news-post'
import { formatFull, isUpcoming, type NewsEntry } from '@/lib/dial/news'
import type { SearchRecord } from '@/lib/dial/search'
import type { Person } from '@/components/dial/person-chip'
import type { PIProfileData } from '@/components/dial/pi-profile'
import type { ProjectData } from '@/components/dial/project-post'
import type { ProjectEntry } from '@/components/dial/project-index'
import type { ProjectSheetEntry } from '@/components/dial/project-sheet'
import type { PublicationPostData } from '@/components/dial/publication-post'
import type {
  Publication as PublicationView,
  PublicationYear,
} from '@/components/dial/publications1'
import type { SpotlightProject } from '@/components/dial/research-sections'
import type { SnapshotPhoto } from '@/components/dial/snapshot'
import type { TeamMember as TeamGridMember } from '@/components/dial/team5-9'
import type { VenueLedgerEntry } from '@/components/dial/venue-ledger'
import type { CollaboratorGroup, RelatedTheme } from '@/components/dial/theme-page-sections'

import type { DialData } from './index'
import type { Award, Grant, News, Project, Publication, ResearchTheme, Team } from './types'
import {
  baseCitationKey,
  formatCitations,
  type CitationAuthor,
  type CitationInput,
  type Citations,
} from '@/lib/dial/cite'

export function createDialViews(d: DialData) {
  const {
    awardName,
    awardPublication,
    awardRecipientNames,
    awardedPaperTitle,
    awardsForProject,
    awardsForPublication,
    awardsForTeamMember,
    director,
    getOrganization,
    getResearchTheme,
    getTeamMember,
    getVenue,
    grantEndYear,
    grantFunderName,
    grantRoleFor,
    grantStartYear,
    grantsForProject,
    isAlumni,
    isFormerResearcher,
    isCollaboration,
    isCollaborator,
    labAwards,
    labInfo,
    labStats,
    news,
    projects,
    projectsByTheme,
    projectsForPublication,
    publicationsForProject,
    relatedPublications,
    publicTeam,
    creditedName,
    publicationAuthorNames,
    publicationTeamIds,
    publicationThemeIds,
    publications,
    publicationsByYear,
    researchThemes,
    resolveIds,
    teamIdForName,
    venueFullName,
    venueLabel,
    venueRecords,
    themeStats,
    themeExampleProjects,
  } = d

  const PLACEHOLDER_IMAGE =
    'https://deifkwefumgah.cloudfront.net/shadcnblocks/block/placeholder-dark-1.svg'

  // ─── Publications ───────────────────────────────────────────────────────────

  /** The Lab PI's name, emphasised in author lists. */
  const highlightAuthors = (): string[] => {
    const pi = director()
    return pi ? [pi.name] : []
  }

  /**
   * The Lab's own people among a publication's authors, in author order, for the
   * row's faces. Only Team Members the site may show: an unreviewed imported
   * person has no business appearing on a public page.
   */
  function publicationFaces(pub: Publication): Person[] {
    return publicationTeamIds(pub)
      .map((id) => getTeamMember(id))
      .filter((m): m is Team => m !== undefined && m.displayInWebsite !== false)
      .map((m) => ({
        name: creditedName(m),
        seed: m.slug,
        photo: m.photo,
        href: `/people/${m.slug}`,
      }))
  }

  /** Short award label for a publication badge, e.g. "Best Paper". */
  function publicationAwardLabel(pub: Publication): string | null {
    const [award] = awardsForPublication(pub)
    return award ? awardName(award) : null
  }

  function toPublicationView(pub: Publication): PublicationView {
    const [project] = projectsForPublication(pub.id)
    return {
      id: pub.id,
      title: pub.title,
      href: `/publications/${pub.id}`,
      authors: publicationAuthorNames(pub).join(', '),
      authorFaces: publicationFaces(pub),
      venue: venueLabel(pub),
      venueFull: venueFullName(pub),
      award: publicationAwardLabel(pub),
      pdfLink: pub.pdf?.link ?? null,
      projectLink: project ? `/projects/${project.slug}` : null,
      doi: pub.doi ?? null,
      themes: publicationThemeIds(pub)
        .map((id) => getResearchTheme(id)?.title)
        .filter((title): title is string => Boolean(title)),
      isOpenAccess: pub.isOpenAccess ?? null,
      isCollaboration: isCollaboration(pub),
      type: pub.type ?? null,
    }
  }

  /** Publications grouped by year, newest first, in the shape PublicationsSection takes. */
  function toPublicationYears(pubs: Publication[]): PublicationYear[] {
    const byYear = new Map<number, PublicationView[]>()
    for (const pub of pubs) {
      const list = byYear.get(pub.year) ?? []
      list.push(toPublicationView(pub))
      byYear.set(pub.year, list)
    }
    return [...byYear.entries()]
      .sort(([a], [b]) => b - a)
      .map(([year, publications]) => ({ year, publications }))
  }

  const TYPE_LABELS: Record<string, string> = {
    conference: 'Conference Paper',
    journal: 'Journal Article',
    workshop: 'Workshop Paper',
    preprint: 'Preprint',
    'extended-abstract': 'Extended Abstract',
    'study-protocol': 'Study Protocol',
    'book-chapter': 'Book Chapter',
  }

  /** Printed only where it is not the plain case; "published" needs no saying. */
  const STATUS_LABELS: Record<string, string> = {
    'accepted-in-press': 'Accepted, in press',
    submitted: 'Under review',
    preprint: 'Preprint',
  }

  /** The Team Member an author entry names, when the record safely matches one. */
  function authorTeamMember(author: Publication['authors'][number]): Team | undefined {
    const id = author.teamMember ?? teamIdForName(author.customAuthor?.name)
    return id ? getTeamMember(id) : undefined
  }

  /** The record's authors as the citation generator takes them. */
  function citationAuthors(pub: Publication): CitationAuthor[] {
    return pub.authors.flatMap((author): CitationAuthor[] => {
      const member = author.teamMember ? getTeamMember(author.teamMember) : undefined
      if (member) {
        const given = [member.firstName, member.middleName].filter(Boolean).join(' ')
        return [{ given, family: member.lastName }]
      }
      const name = author.customAuthor?.name
      return name ? [{ name }] : []
    })
  }

  /**
   * BibTeX keys, unique across the Lab's publications. Two papers that would
   * share "rony2024understanding" both take a letter, oldest first, the way
   * Google Scholar and biblatex do - so a reader citing both gets two entries,
   * and neither key changes when a third, unrelated paper is added.
   */
  let citationKeys: Map<string, string> | undefined
  function citationKeyFor(pub: Publication): string {
    if (!citationKeys) {
      const groups = new Map<string, Publication[]>()
      for (const p of publications) {
        const key = baseCitationKey({ title: p.title, year: p.year, authors: citationAuthors(p) })
        groups.set(key, [...(groups.get(key) ?? []), p])
      }
      citationKeys = new Map()
      for (const [key, group] of groups) {
        if (group.length === 1) {
          citationKeys.set(group[0].id, key)
          continue
        }
        group
          .sort(
            (a, b) =>
              (a.publicationDate ?? '').localeCompare(b.publicationDate ?? '') ||
              a.title.localeCompare(b.title),
          )
          .forEach((p, i) => citationKeys!.set(p.id, key + String.fromCharCode(97 + i)))
      }
    }
    return citationKeys.get(pub.id) ?? ''
  }

  /**
   * A paper's citations, generated from the record. A Team Member author is
   * cited from their structured name; anyone else from the name as printed.
   */
  function citationsFor(pub: Publication): Citations {
    const venue = pub.venue ? getVenue(pub.venue) : undefined
    const input: CitationInput = {
      id: pub.id,
      key: citationKeyFor(pub) || undefined,
      title: pub.title,
      authors: citationAuthors(pub),
      type: pub.type ?? venue?.type ?? null,
      container: venue?.name ?? pub.venueLabel ?? null,
      containerShort: venue?.shortName && venue.shortName !== venue.name ? venue.shortName : null,
      year: pub.year,
      date: pub.publicationDate,
      volume: pub.volume,
      issue: pub.issue,
      pageStart: pub.pageStart,
      pageEnd: pub.pageEnd,
      publisher: pub.publisher,
      location: pub.location,
      doi: pub.doi,
      url: pub.externalUrl,
      status: pub.status === 'published' ? null : pub.status,
    }
    return formatCitations(input)
  }

  /** One paper's own page: the record, plus the links out of it. */
  function toPublicationPost(pub: Publication): PublicationPostData {
    const venue = pub.venue ? getVenue(pub.venue) : undefined

    return {
      title: pub.title,
      year: pub.year,
      typeLabel: pub.type ? (TYPE_LABELS[pub.type] ?? null) : null,
      statusLabel: STATUS_LABELS[pub.status] ?? null,
      authors: pub.authors.map((author, i) => {
        const member = authorTeamMember(author)
        // Only people the site actually shows get a link; a hidden or
        // collaborator-only record is still just a name in the byline.
        const linked = member && member.displayInWebsite !== false && !isCollaborator(member)
        return {
          id: member?.id ?? `${pub.id}-author-${i}`,
          name: member?.name ?? author.customAuthor?.name ?? '',
          creditedName: member ? creditedName(member) : undefined,
          href: linked ? `/people/${member.slug}` : null,
          role: linked ? teamRoleLabel(member) : null,
          photo: linked ? (member.photo ?? null) : null,
        }
      }),
      venue: venue
        ? { name: venue.name, shortName: venue.shortName ?? null, url: venue.url ?? null }
        : pub.venueLabel
          ? { name: pub.venueLabel }
          : null,
      abstract: pub.abstract ?? null,
      citations: citationsFor(pub),
      doi: pub.doi ?? null,
      externalUrl: pub.externalUrl ?? null,
      pdfLink: pub.pdf?.link ?? null,
      isOpenAccess: pub.isOpenAccess ?? false,
      themes: publicationThemeIds(pub)
        .map(getResearchTheme)
        .filter((theme): theme is ResearchTheme => Boolean(theme))
        .map((theme) => ({
          id: theme.id,
          slug: theme.slug,
          title: theme.title,
          href: `/research/${theme.slug}`,
        })),
      projects: projectsForPublication(pub.id).map((project) => ({
        id: project.id,
        slug: project.slug,
        title: project.title,
        href: `/projects/${project.slug}`,
      })),
      awards: awardsForPublication(pub).map((award) => ({
        id: award.id,
        title: awardName(award),
        year: award.year,
        organization:
          award.organizationLabel ??
          (award.organization ? (getOrganization(award.organization)?.name ?? null) : null),
      })),
      related: toPublicationYears(relatedPublications(pub)),
    }
  }

  // ─── Projects ───────────────────────────────────────────────────────────────

  const themeTitles = (project: Project): string[] =>
    resolveIds(project.themes, getResearchTheme).map((t) => t.title)

  /** The first linked Team Member, which the sources list as lead where they name one. */
  function projectLead(project: Project): Team | undefined {
    return resolveIds(project.teamMembers, getTeamMember).find((m) => m.displayInWebsite !== false)
  }

  /** A project's public team in the People page's order. Who leads it stays `projectLead`. */
  function projectTeam(project: Project): Team[] {
    const order = peopleOrder()
    const place = (m: Team) => order.get(m.slug) ?? Infinity
    return resolveIds(project.teamMembers, getTeamMember)
      .filter((m) => m.displayInWebsite !== false)
      .toSorted((a, b) => place(a) - place(b) || a.name.localeCompare(b.name))
  }

  function projectAwardBadge(project: Project): { title: string } | undefined {
    const [award] = awardsForProject(project)
    return award ? { title: `${awardName(award)} · ${award.year}` } : undefined
  }

  function toProjectEntry(project: Project): ProjectEntry {
    const lead = projectLead(project)
    return {
      id: project.id,
      slug: project.slug,
      title: project.title,
      localName: project.localName ?? null,
      abstract: project.abstract ?? '',
      themes: themeTitles(project),
      status: project.status ?? null,
      leadResearcher: lead ? creditedName(lead) : null,
      award: projectAwardBadge(project),
      publicationCount: project.publications?.length ?? 0,
      team: projectTeam(project).map((m) => ({
        name: creditedName(m),
        seed: m.slug,
        photo: m.photo ?? null,
      })),
    }
  }

  /** Home's version of the entry, with the photo its row sticks in. */
  function toProjectSheetEntry(project: Project): ProjectSheetEntry {
    const { heroImage, heroImageWidth, heroImageHeight, heroImageFocus } = project
    return {
      ...toProjectEntry(project),
      photo: heroImage
        ? {
            src: heroImage,
            ratio: heroImageWidth && heroImageHeight ? heroImageWidth / heroImageHeight : null,
            focus: heroImageFocus ?? '50% 50%',
          }
        : null,
    }
  }

  function toResearchProject(project: Project): ResearchProject {
    return {
      id: project.id,
      slug: project.slug,
      title: project.title,
      localName: project.localName ?? null,
      abstract: project.abstract ?? '',
      keywords: [],
      status: project.status ?? null,
      publicationCount: project.publications?.length ?? 0,
      teamMemberCount: project.teamMembers?.length ?? 0,
      award: projectAwardBadge(project),
    }
  }

  /** Splits a record's `## Heading` / paragraph content into titled sections. */
  function contentSections(
    content: string | null | undefined,
  ): { heading: string; body: string }[] {
    if (!content) return []
    const sections: { heading: string; body: string }[] = []
    for (const block of content.split(/\n\n+/)) {
      const heading = block.match(/^## (.+)$/)
      if (heading) sections.push({ heading: heading[1], body: '' })
      else if (sections.length > 0) {
        const last = sections[sections.length - 1]
        last.body = last.body ? `${last.body}\n\n${block}` : block
      } else sections.push({ heading: 'About the project', body: block })
    }
    return sections
  }

  function formatAmount(g: Grant): string | null {
    if (g.amountValue != null && g.amountCurrency) {
      return `${g.amountCurrency} ${g.amountValue.toLocaleString('en-US')}`
    }
    return g.amountLabel ?? null
  }

  function teamRoleLabel(member: Team): string {
    if (member.role === 'director') return 'Principal Investigator'
    if (isFormerResearcher(member)) return 'Former Researcher'
    if (isAlumni(member)) return 'Alumni'
    return member.title.split(/[;,]/)[0]
  }

  /**
   * The heading a project's team is filed under. Coarser than a person's title on
   * purpose: the aside is scanned by role, and eleven slightly different titles
   * make eleven headings of one. In the order the aside prints them.
   */
  const TEAM_GROUPS = [
    'Principal Investigator',
    'Researchers',
    'Faculty',
    'Collaborators',
    'Alumni',
    'Former Researchers',
  ] as const

  function teamGroup(member: Team): (typeof TEAM_GROUPS)[number] {
    if (member.role === 'director') return 'Principal Investigator'
    if (member.role === 'faculty') return 'Faculty'
    if (isFormerResearcher(member)) return 'Former Researchers'
    if (isAlumni(member)) return 'Alumni'
    if (isCollaborator(member)) return 'Collaborators'
    return 'Researchers'
  }

  function toProjectPost(project: Project): ProjectData {
    const team = projectTeam(project)
    const grants = grantsForProject(project)
    const metaItems = grants.map((g) => ({
      label: 'Funding',
      value: [grantFunderName(g), g.title, formatAmount(g)].filter(Boolean).join(' · '),
    }))
    if (project.externalUrl) metaItems.push({ label: 'Project site', value: project.externalUrl })
    return {
      title: project.title,
      localName: project.localName ?? undefined,
      overview: project.abstract ?? '',
      heroImageUrl: project.heroImage ?? undefined,
      heroImageAlt: project.heroImageAlt ?? undefined,
      startDate: project.startDate ?? undefined,
      endDate: project.endDate ?? undefined,
      status: project.status ?? null,
      teamMembers: team
        .toSorted((a, b) => TEAM_GROUPS.indexOf(teamGroup(a)) - TEAM_GROUPS.indexOf(teamGroup(b)))
        .map((m) => ({
          id: m.id,
          name: creditedName(m),
          role: teamRoleLabel(m),
          group: teamGroup(m),
          avatarUrl: m.photo ?? undefined,
          slug: m.slug,
          // Every Team Member the site may show has a profile page.
          href: `/people/${m.slug}`,
        })),
      themes: resolveIds(project.themes, getResearchTheme).map((t) => ({
        id: t.id,
        slug: t.slug,
        title: t.title,
        href: `/research/${t.slug}`,
      })),
      awards: awardsForProject(project).map((a) => ({
        id: a.id,
        title: awardName(a),
        year: a.year,
      })),
      publications: toPublicationYears(publicationsForProject(project)),
      content: [
        { heading: 'Overview', body: project.abstract ?? '' },
        ...contentSections(project.content),
      ].filter((section) => section.body),
      trace:
        project.slug === 'protibadi'
          ? {
              heading: 'From a place to ask for help to a device that can respond in the moment.',
              steps: [
                {
                  label: 'Starting point',
                  detail: 'A website designed to support women facing sexual harassment.',
                },
                {
                  label: 'Material outcome',
                  detail:
                    'A low-cost wearable designed to work through available connections, from Bluetooth to cellular and cloud networks.',
                },
                {
                  label: 'Research context',
                  detail: 'Bangladesh, with later exploration in India and Pakistan.',
                },
              ],
            }
          : undefined,
      metaItems,
    }
  }

  function toSpotlightProject(project: Project): SpotlightProject {
    const [award] = awardsForProject(project)
    return {
      title: project.title,
      localName: project.localName ?? null,
      description: project.abstract ?? '',
      href: `/projects/${project.slug}`,
      badge: award ? awardName(award) : (themeTitles(project)[0] ?? 'Project'),
      image: project.heroImage ?? PLACEHOLDER_IMAGE,
    }
  }

  // ─── Team ───────────────────────────────────────────────────────────────────

  const socialUrl = (member: Team, platform: string) =>
    member.socials?.find((s) => s.platform === platform)?.url

  function affiliationName(member: Team): string {
    const org = member.affiliation ? getOrganization(member.affiliation) : undefined
    return member.affiliationLabel ?? org?.name ?? ''
  }

  function shortAffiliation(member: Team): string {
    const org = member.affiliation ? getOrganization(member.affiliation) : undefined
    return org?.shortName ?? affiliationName(member)
  }

  /**
   * The affiliation only when it is somewhere other than the Lab's own
   * institution. DIAL sits inside NSU, so "NSU" beside a name says nothing; the
   * tag is there to mark the people who come from elsewhere.
   */
  function externalAffiliation(member: Team): string | null {
    if (affiliationName(member).toLowerCase() === labInfo.institution.toLowerCase()) return null
    return shortAffiliation(member) || null
  }

  function toTeamGridMember(member: Team): TeamGridMember {
    return {
      name: creditedName(member),
      slug: member.slug,
      title: member.title,
      affiliation: externalAffiliation(member) ?? '',
      interests: member.researchInterests ?? undefined,
      scholar: socialUrl(member, 'google-scholar'),
      site: socialUrl(member, 'website'),
      photo: member.photo ?? undefined,
    }
  }

  const RESEARCH_ROLES = ['postdoc', 'visiting', 'research-staff']
  const GRADUATE_ROLES = ['phd-student', 'masters-student', 'graduate-ra']

  /**
   * By role in the order given, then by the place set in the dashboard, then by name. A role
   * not listed goes last, and so does a person without a place.
   */
  const bySeniority =
    (roles: string[] = []) =>
    (a: Team, b: Team) => {
      const roleRank = (m: Team) => (roles.includes(m.role) ? roles.indexOf(m.role) : roles.length)
      return (
        roleRank(a) - roleRank(b) ||
        (a.seniority ?? Infinity) - (b.seniority ?? Infinity) ||
        a.name.localeCompare(b.name)
      )
    }

  /**
   * Alumni who still work with the Lab from abroad. The People page lists them under both, and
   * a person has one role, so they are named here.
   */
  const ALUMNI_COLLABORATORS = ['rahat-jahangir-rony', 'kimia-t-zaman']

  /** The People page's groups, derived from roles and roster sections. */
  function peopleGroups() {
    const visible = publicTeam()
    const in_ = (section: Team['rosterSection']) => (m: Team) =>
      !isAlumni(m) && m.role !== 'director' && m.rosterSection === section
    const researchers = visible.filter(in_('researchers'))
    return {
      faculty: researchers
        .filter((m) => m.role === 'faculty')
        .toSorted(bySeniority())
        .map(toTeamGridMember),
      researchStaff: researchers
        .filter((m) => m.role !== 'faculty' && m.role !== 'staff')
        .toSorted(bySeniority(RESEARCH_ROLES))
        // The lab's own team: a university elsewhere stays on their page.
        .map((m) => ({ ...toTeamGridMember(m), affiliation: '' })),
      administration: researchers
        .filter((m) => m.role === 'staff')
        .toSorted(bySeniority())
        .map(toTeamGridMember),
      graduateRAs: visible
        .filter(in_('graduate'))
        .toSorted(bySeniority(GRADUATE_ROLES))
        .map(toTeamGridMember),
      undergraduateRAs: visible
        .filter(in_('undergraduate'))
        .toSorted(bySeniority())
        .map(toTeamGridMember),
      internationalCollaborators: [
        ...visible.filter((m) => m.role === 'international-collaborator').toSorted(bySeniority()),
        ...ALUMNI_COLLABORATORS.flatMap((slug) => visible.find((m) => m.slug === slug) ?? []),
      ].map((m) => ({ ...toTeamGridMember(m), title: m.currentPosition || m.title })),
      collaborators: visible
        .filter((m) => isCollaborator(m) && m.role !== 'international-collaborator')
        .map(toTeamGridMember),
      formerResearchers: visible
        .filter(isFormerResearcher)
        .toSorted(bySeniority())
        .map(toTeamGridMember),
    }
  }

  function toAlumni(member: Team): Alumni {
    return {
      name: creditedName(member),
      slug: member.slug,
      photo: member.photo ?? undefined,
      currentPosition: member.currentPosition ?? undefined,
      alumniYear: member.alumniYear ?? undefined,
    }
  }

  /** People who left the Lab for somewhere. The rest are `formerResearchers` above. */
  const alumniList = (): Alumni[] =>
    publicTeam()
      .filter((m) => isAlumni(m) && !isFormerResearcher(m))
      .toSorted((a, b) => (b.alumniYear ?? 0) - (a.alumniYear ?? 0))
      .map(toAlumni)

  /**
   * Everyone's place down the People page, by slug; its sections are in the order that page
   * lists them. Someone in two sections takes the later one, which for an alum is Alumni.
   */
  let places: Map<string, number> | undefined
  function peopleOrder(): Map<string, number> {
    if (places) return places
    const g = peopleGroups()
    const slugs = [
      director()?.slug,
      ...[
        g.researchStaff,
        g.faculty,
        g.internationalCollaborators,
        g.graduateRAs,
        g.undergraduateRAs,
        g.administration,
        g.collaborators,
        alumniList(),
        g.formerResearchers,
      ].flatMap((people) => people.map((p) => p.slug)),
    ]
    places = new Map(slugs.flatMap((slug, i) => (slug ? [[slug, i] as const] : [])))
    return places
  }

  const SOCIAL_PLATFORM: Record<string, Social['platform']> = {
    'google-scholar': 'google-scholar',
    linkedin: 'linkedin',
    github: 'github',
    x: 'x',
    website: 'personal-site',
  }

  function toMemberProfile(member: Team): MemberProfileData {
    const org = member.affiliation ? getOrganization(member.affiliation) : undefined
    const title =
      isAlumni(member) && member.currentPosition && member.currentPosition !== member.title
        ? `${member.currentPosition} · formerly ${member.title.replace(/^Former /, '')}`
        : member.title
    return {
      name: creditedName(member),
      title,
      role: isFormerResearcher(member) ? 'Former Researcher' : member.roleName,
      affiliation: { name: affiliationName(member), url: org?.url ?? undefined },
      photo: member.photo ?? undefined,
      bio: member.bio ?? '',
      researchInterests: member.researchInterests ?? [],
      // Alumni have left: their address stays in the dashboard, off the site.
      email: isAlumni(member) ? undefined : (member.email ?? undefined),
      orcid: member.orcid ?? undefined,
      socials: (member.socials ?? []).flatMap((s) =>
        SOCIAL_PLATFORM[s.platform] ? [{ platform: SOCIAL_PLATFORM[s.platform], url: s.url }] : [],
      ),
      awards: awardsForTeamMember(member.id).map(toAwardListItem),
    }
  }

  /** A Grant as the member page lists it. */
  function toMemberGrant(g: Grant, teamId: string) {
    return {
      id: g.id,
      title: g.title,
      funder: grantFunderName(g),
      yearStart: grantStartYear(g),
      yearEnd: grantEndYear(g),
      role: grantRoleFor(g, teamId),
    }
  }

  /**
   * An Award as a person's page lists it, in parts rather than one joined line,
   * so the list can set name, body, year and paper each in its own place. The
   * paper links to its page when it is in the record.
   */
  function toAwardListItem(award: Award): AwardListItem {
    const pub = awardPublication(award)
    const paperTitle = pub?.title ?? awardedPaperTitle(award)
    return {
      name: awardName(award),
      organization:
        award.organizationLabel ??
        (award.organization ? getOrganization(award.organization)?.name : null) ??
        null,
      year: award.year,
      category: award.category ?? null,
      paper: paperTitle
        ? { title: paperTitle, href: pub ? `/publications/${pub.id}` : null }
        : null,
    }
  }

  function toPIProfile(): PIProfileData | null {
    const pi = director()
    if (!pi) return null
    return {
      name: creditedName(pi),
      title: pi.title,
      photo: pi.photo ?? null,
      photoAlt: pi.photoAlt ?? null,
      bio: pi.bio ?? null,
      awards: awardsForTeamMember(pi.id)
        .filter((a) => a.featured)
        .map(toAwardListItem),
      scholarUrl: socialUrl(pi, 'google-scholar') ?? null,
      email: pi.email ?? null,
      profileHref: `/people/${pi.slug}`,
    }
  }

  // ─── Awards ─────────────────────────────────────────────────────────────────

  const AWARD_CATEGORIES: AwardCategory[] = [
    'best-paper',
    'best-poster',
    'honorable-mention',
    'impact',
    'research-grant',
    'fellowship',
    'recognition',
    'competition',
    'scholarship',
    'other',
  ]

  function toAwardRow(award: Award): AwardRow {
    const pub = awardPublication(award)
    const category = AWARD_CATEGORIES.find((c) => c === award.category) ?? 'other'
    return {
      title: awardName(award),
      year: award.year,
      category,
      organization:
        award.organizationLabel ??
        (award.organization ? getOrganization(award.organization)?.name : undefined) ??
        '-',
      linkedPublication: pub?.title ?? awardedPaperTitle(award) ?? undefined,
      linkedPublicationHref: pub ? `/publications/${pub.id}` : undefined,
      recipients: awardRecipientNames(award),
      isFeatured: award.featured ?? false,
    }
  }

  // ─── News ───────────────────────────────────────────────────────────────────

  function toNewsEntry(item: News): NewsEntry {
    return {
      slug: item.slug,
      type: item.type,
      date: item.date,
      datePrecision: item.datePrecision ?? undefined,
      title: item.title,
      description: item.description,
      photo: item.photo ?? undefined,
      photoAlt: item.photoAlt ?? undefined,
      photoWidth: item.photoWidth ?? undefined,
      photoHeight: item.photoHeight ?? undefined,
      url: item.url ?? undefined,
    }
  }

  const newsEntries = (): NewsEntry[] => news.map(toNewsEntry)

  /**
   * The named News entries' photographs, in the order asked for. An entry that
   * is gone or has lost its photo drops out, so a page never shows a gap.
   */
  const snapshots = (...slugs: string[]): SnapshotPhoto[] =>
    slugs.flatMap((slug) => {
      const entry = news.find((item) => item.slug === slug)
      if (!entry?.photo || !entry.photoWidth || !entry.photoHeight) return []
      return {
        slug,
        caption: entry.title,
        src: entry.photo,
        alt: entry.photoAlt ?? '',
        width: entry.photoWidth,
        height: entry.photoHeight,
      }
    })

  /**
   * One news entry with its neighbours in the archive. News records carry no
   * relationships, so "what else" is the archive either side of this date - the
   * honest adjacency, not an invented topical one.
   */
  function toNewsPost(slug: string): NewsPostData | null {
    const entry = news.find((item) => item.slug === slug)
    if (!entry) return null
    // Newest first, which is the order the archive prints in.
    const ordered = news.toSorted((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    const i = ordered.findIndex((item) => item.slug === slug)
    const neighbour = (n: News | undefined) =>
      n ? { slug: n.slug, title: n.title, type: n.type } : null
    return {
      entry: toNewsEntry(entry),
      newer: neighbour(ordered[i - 1]),
      older: neighbour(ordered[i + 1]),
    }
  }

  // ─── Research Themes ────────────────────────────────────────────────────────

  /** Collaborators on a theme: collaborator-role Team Members on its Projects, by affiliation. */
  function themeCollaboratorGroups(themeId: string): CollaboratorGroup[] {
    const people = new Map<string, Team>()
    for (const project of projectsByTheme(themeId)) {
      for (const member of resolveIds(project.teamMembers, getTeamMember)) {
        if (isCollaborator(member) && member.displayInWebsite !== false)
          people.set(member.id, member)
      }
    }
    const groups = new Map<string, CollaboratorGroup>()
    for (const member of people.values()) {
      const institution = affiliationName(member) || 'Independent'
      const group = groups.get(institution) ?? { institution, collaborators: [] }
      group.collaborators.push({ name: creditedName(member), role: member.title })
      groups.set(institution, group)
    }
    return [...groups.values()]
  }

  function toRelatedTheme(theme: ResearchTheme): RelatedTheme {
    return { name: theme.title, slug: theme.slug, description: theme.shortDescription ?? '' }
  }

  // ─── Navigation ─────────────────────────────────────────────────────────────

  /** Everything the (client) navbar shows, computed on the server. */
  function getNavData(): NavData {
    const stats = labStats()
    const [latest] = newsEntries()
      .filter((entry) => !isUpcoming(entry.date))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    return {
      researchThemes: researchThemes.map((t) => ({
        id: t.id,
        title: t.title,
        slug: t.slug,
        projects: themeStats(t.id).projects,
        examples: themeExampleProjects(t.id)
          .slice(0, 2)
          .map((p) => p.title),
      })),
      projectCount: stats.projects,
      publicationCount: stats.publications,
      awardCount: stats.labAwards,
      teamCount: publicTeam().filter((m) => !isAlumni(m)).length,
      since: labInfo.hciResearchSince ?? null,
      latestNews: latest ? formatFull(latest.date, latest.datePrecision) : null,
    }
  }

  // ─── Search ─────────────────────────────────────────────────────────────────

  /** Every record with a page to land on, for the search dialog. */
  function searchRecords(): SearchRecord[] {
    const themeSlug = (ids: string[] | null | undefined) =>
      resolveIds(ids, getResearchTheme)[0]?.slug
    const line = (...parts: (string | number | null | undefined)[]) =>
      parts.filter(Boolean).join(' · ')

    return [
      ...researchThemes.map((theme): SearchRecord => ({
        kind: 'theme',
        title: theme.title,
        href: `/research/${theme.slug}`,
        detail: theme.shortDescription ?? '',
        theme: theme.slug,
      })),
      ...publicTeam().map((member): SearchRecord => ({
        kind: 'person',
        title: creditedName(member),
        href: `/people/${member.slug}`,
        detail: line(teamRoleLabel(member), externalAffiliation(member)),
        terms: [...(member.nameVariants ?? []), ...(member.researchInterests ?? [])].join(' '),
        seed: member.slug,
        photo: member.photo,
      })),
      ...projects.map((project): SearchRecord => ({
        kind: 'project',
        title: project.title,
        href: `/projects/${project.slug}`,
        detail: line(project.localName, themeTitles(project).join(', ')),
        theme: themeSlug(project.themes),
      })),
      ...publicationsByYear().map((pub): SearchRecord => ({
        kind: 'publication',
        title: pub.title,
        href: `/publications/${pub.id}`,
        detail: line(venueLabel(pub), pub.year, publicationAuthorNames(pub).join(', ')),
        terms: venueFullName(pub) ?? undefined,
        theme: themeSlug(publicationThemeIds(pub)),
      })),
      // An Award has no page of its own: it lands on its paper, or the list.
      ...labAwards().map((award): SearchRecord => {
        const { title, year, organization, linkedPublication, linkedPublicationHref } =
          toAwardRow(award)
        return {
          kind: 'award',
          title,
          href: linkedPublicationHref ?? '/awards',
          detail: line(organization === '-' ? null : organization, year, linkedPublication),
        }
      }),
      ...newsEntries()
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .map((entry): SearchRecord => ({
          kind: 'news',
          title: entry.title,
          href: `/news/${entry.slug}`,
          detail: formatFull(entry.date, entry.datePrecision),
          newsType: entry.type,
        })),
    ]
  }

  // ─── Venues ─────────────────────────────────────────────────────────────────

  /**
   * The Lab's top venues as ledger entries, most-published first: the prestige
   * signal on /about.
   */
  function topVenueEntries(limit = 6): VenueLedgerEntry[] {
    return venueRecords(limit).map(({ venue, publicationCount, years, awards }) => ({
      shortName: venue.shortName ?? venue.name,
      name: venue.name,
      type: venue.type,
      publicationCount,
      years: years
        ? years.min === years.max
          ? String(years.min)
          : `${years.min}–${years.max}`
        : null,
      awards: awards.map((a) => `${awardName(a)}, ${a.year}`),
    }))
  }

  return {
    highlightAuthors,
    citationsFor,
    toPublicationView,
    toPublicationYears,
    toPublicationPost,
    toProjectEntry,
    toProjectSheetEntry,
    toResearchProject,
    toProjectPost,
    toSpotlightProject,
    toTeamGridMember,
    peopleGroups,
    toAlumni,
    alumniList,
    toMemberProfile,
    toMemberGrant,
    toPIProfile,
    toAwardRow,
    toNewsEntry,
    newsEntries,
    snapshots,
    toNewsPost,
    themeCollaboratorGroups,
    toRelatedTheme,
    getNavData,
    searchRecords,
    topVenueEntries,
  }
}

export type DialViews = ReturnType<typeof createDialViews>
