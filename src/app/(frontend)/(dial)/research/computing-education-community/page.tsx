import { ThemePage } from '@/components/dial/theme-page'
import { themeMetadata } from '@/lib/dial/seo'

export const generateMetadata = () =>
  themeMetadata('computing-education-community', 'Computing Education & Community')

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
