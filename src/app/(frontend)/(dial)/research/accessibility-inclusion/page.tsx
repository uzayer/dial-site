import { ThemePage } from '@/components/dial/theme-page'
import { themeMetadata } from '@/lib/dial/seo'

export const generateMetadata = () =>
  themeMetadata('accessibility-inclusion', 'Accessibility & Inclusion')

// One of DIAL's nine explicit Research Theme routes (labs/dial/frontend.md).
// Its text and records come from Payload.
export default function AccessibilityInclusionPage() {
  return (
    <ThemePage
      slug="accessibility-inclusion"
      relatedSlugs={['ictd', 'gender-feminist-hci', 'mental-health-wellbeing']}
    />
  )
}
