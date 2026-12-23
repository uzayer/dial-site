import { ThemePage } from '@/components/dial/theme-page'
import { themeMetadata } from '@/lib/dial/seo'

export const generateMetadata = () => themeMetadata('ictd', 'ICT for Development')

// One of DIAL's nine explicit Research Theme routes (labs/dial/frontend.md).
// Its text and records come from Payload.
export default function ICTDPage() {
  return (
    <ThemePage
      slug="ictd"
      relatedSlugs={['accessibility-inclusion', 'gender-feminist-hci', 'iot-low-cost-hardware']}
    />
  )
}
