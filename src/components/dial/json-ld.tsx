import { serializeJsonLd, type JsonLd as JsonLdData } from '@labkit/core/seo'

/** Structured data for search engines, from `src/lib/dial/seo.ts`. */
export const JsonLd = ({ data }: { data: JsonLdData }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />
)
