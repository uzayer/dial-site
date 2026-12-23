import { ThemePage } from '@/components/dial/theme-page'
import { themeMetadata } from '@/lib/dial/seo'

export const generateMetadata = () =>
  themeMetadata('explainable-ai-ml', 'Explainable AI & Machine Learning')

// One of DIAL's nine explicit Research Theme routes (labs/dial/frontend.md).
// Its text and records come from Payload.
export default function ExplainableAIMLPage() {
  return (
    <ThemePage
      slug="explainable-ai-ml"
      relatedSlugs={['ictd', 'infodemic-misinformation', 'safety-security']}
    />
  )
}
