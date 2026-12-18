import { ThemePage } from '@/components/dial/theme-page'

export const metadata = { title: 'Computing Education & Community' }

// One of DIAL's nine explicit Research Theme routes (labs/dial/frontend.md).
// Its text and records come from Payload.
export default function ComputingEducationCommunityPage() {
  return (
    <ThemePage
      slug="computing-education-community"
      relatedSlugs={['gender-feminist-hci', 'iot-low-cost-hardware', 'ictd']}
    />
  )
}
