import { ThemePage } from '@/components/dial/theme-page'

export const metadata = { title: 'Safety & Security' }

// One of DIAL's nine explicit Research Theme routes (labs/dial/frontend.md).
// Its text and records come from Payload.
export default function SafetySecurityPage() {
  return (
    <ThemePage
      slug="safety-security"
      relatedSlugs={['gender-feminist-hci', 'infodemic-misinformation', 'explainable-ai-ml']}
    />
  )
}
