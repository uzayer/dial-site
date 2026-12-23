import { ThemePage } from '@/components/dial/theme-page'
import { themeMetadata } from '@/lib/dial/seo'

export const generateMetadata = () =>
  themeMetadata('infodemic-misinformation', 'Infodemic & Misinformation')

// One of DIAL's nine explicit Research Theme routes (labs/dial/frontend.md).
// Its text and records come from Payload.
export default function InfodemicMisinformationPage() {
  return (
    <ThemePage
      slug="infodemic-misinformation"
      relatedSlugs={['safety-security', 'explainable-ai-ml', 'computing-education-community']}
    />
  )
}
