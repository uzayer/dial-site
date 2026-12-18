import { ThemePage } from '@/components/dial/theme-page'

export const metadata = { title: 'Accessibility & Inclusion' }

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
