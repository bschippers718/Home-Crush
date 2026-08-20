import { ExploreClient } from "@/components/explore-client"
import { listPlaces } from "@/lib/data"

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string }>
}) {
  const [allPlaces, query] = await Promise.all([listPlaces(), searchParams])
  const authEnabled =
    Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
    Boolean(process.env.CLERK_SECRET_KEY)

  return <ExploreClient places={allPlaces} authEnabled={authEnabled} focusSearch={query.focus === "search"} />
}
