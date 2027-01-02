import { ClosingNote } from '@/components/dial/closing-note'
import { sectionSpacing } from '@/components/dial/editorial'
import { PageHeader } from '@/components/dial/page-header'
import { PeopleRoster } from '@/components/dial/people-roster'
import { PIProfile } from '@/components/dial/pi-profile'
import { ScrollRuler } from '@/components/dial/scroll-ruler'
import { SnapshotStrip } from '@/components/dial/snapshot'
import { cn } from '@/lib/utils'
import { getDial } from '@/lib/dial/data/get'

export const metadata = {
  title: 'People',
  description:
    'Meet the researchers, students, and collaborators behind the Design Inclusion and Access Lab at North South University.',
}

export default async function PeoplePage() {
  const { labStats, peopleGroups, alumniLists, toPIProfile, snapshots } = await getDial()
  const stats = labStats()
  const pi = toPIProfile()
  const groups = peopleGroups()
  const alumni = alumniLists()
  const labPhotos = snapshots(
    'historical-places-visit-2020',
    'chi-2019-bangladeshi-researchers-meetup',
    'summer-school-meetup-chi-2019',
  )

  return (
    <>
      <PageHeader
        title="People"
        facts={[
          { value: String(stats.researchersMentored), label: 'Researchers mentored' },
          { value: String(stats.alumniPlaced), label: 'Alumni placed' },
        ]}
      />

      {pi && <PIProfile pi={pi} className="[&>div]:border-t-0 [&>div]:pt-0" />}

      <section className={cn('container', sectionSpacing)}>
        <PeopleRoster
          title="The Lab"
          groups={[
            { title: 'Core Research Team', members: groups.researchStaff },
            { title: 'Core Faculty Collaborators', members: groups.faculty },
            { title: 'International Collaborators', members: groups.internationalCollaborators },
            { title: 'Graduate Researchers', members: groups.graduateRAs },
            { title: 'Undergraduate Student Researchers', members: groups.undergraduateRAs },
            { title: 'Industry Collaborators', members: groups.industryCollaborators },
            { title: 'Administration', members: groups.administration },
            { title: 'Collaborators', members: groups.collaborators },
          ]}
          alumniGroups={[
            { title: 'Alumni: Academia', people: alumni.academia },
            { title: 'Alumni: Industry', people: alumni.industry },
          ]}
          formerResearchers={groups.formerResearchers}
        />
        <SnapshotStrip photos={labPhotos} className="mt-16" />
      </section>

      <ScrollRuler />

      <ClosingNote
        className="pt-4"
        heading="No prerequisites. Curious about HCI and ready for fieldwork in Bangladesh?"
        links={[
          { text: 'Apply to join', href: '/join-us' },
          { text: 'Contact the lab', href: '/contact' },
        ]}
      />
    </>
  )
}
