import { ThemePage } from '@/components/dial/theme-page'
import { themeMetadata } from '@/lib/dial/seo'

export const generateMetadata = () => themeMetadata('safety-security', 'Safety & Security')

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
