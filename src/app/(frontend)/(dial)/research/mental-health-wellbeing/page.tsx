import { ThemePage } from '@/components/dial/theme-page'
import { themeMetadata } from '@/lib/dial/seo'

export const generateMetadata = () =>
  themeMetadata('mental-health-wellbeing', 'Mental Health & Wellbeing')

// One of DIAL's nine explicit Research Theme routes (labs/dial/frontend.md).
// Its text and records come from Payload.
export default function MentalHealthWellbeingPage() {
  return (
    <ThemePage
      slug="mental-health-wellbeing"
      relatedSlugs={['accessibility-inclusion', 'ictd', 'computing-education-community']}
    />
  )
}
