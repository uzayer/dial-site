import { ThemePage } from '@/components/dial/theme-page'
import { themeMetadata } from '@/lib/dial/seo'

export const generateMetadata = () => themeMetadata('gender-feminist-hci', 'Gender & Feminist HCI')

// One of DIAL's nine explicit Research Theme routes (labs/dial/frontend.md).
// Its text and records come from Payload.
export default function GenderFeministHCIPage() {
  return (
    <ThemePage
      slug="gender-feminist-hci"
      relatedSlugs={['accessibility-inclusion', 'safety-security', 'ictd']}
    />
  )
}
