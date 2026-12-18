import { ThemePage } from '@/components/dial/theme-page'

export const metadata = { title: 'Gender & Feminist HCI' }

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
