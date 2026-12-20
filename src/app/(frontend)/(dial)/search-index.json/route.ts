import { getDial } from '@/lib/dial/data/get'

// Cached like the pages: until a record changes, with the hour as a backstop
// (see ../layout.tsx).
export const dynamic = 'force-static'
export const revalidate = 3600

/** The records the search dialog looks through, fetched when it first opens. */
export async function GET() {
  const { searchRecords } = await getDial()
  return Response.json(searchRecords())
}
