import { ThemePage } from '@/components/dial/theme-page'
import { themeMetadata } from '@/lib/dial/seo'

export const generateMetadata = () =>
  themeMetadata('iot-low-cost-hardware', 'IoT & Low-cost Hardware')

// One of DIAL's nine explicit Research Theme routes (labs/dial/frontend.md).
// Its text and records come from Payload.
export default function IoTLowCostHardwarePage() {
  return (
    <ThemePage
      slug="iot-low-cost-hardware"
      relatedSlugs={['ictd', 'computing-education-community', 'explainable-ai-ml']}
    />
  )
}
