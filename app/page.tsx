import { ExploreClient } from "@/components/explore-client"
import { formatDailyHauntDate, getDailyHauntDate, getDailyHauntSet } from "@/lib/daily-haunt"
import { listPlaces } from "@/lib/data"
import { getCommittedMarkets, getZillowResearchMeta } from "@/lib/data/zillow-research"
import { PLACE_TAGS, type PlaceTag } from "@/lib/types"

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string; tag?: string; zip?: string }>
}) {
  const [allPlaces, query] = await Promise.all([listPlaces(), searchParams])
  const dailyPlaces = (await getDailyHauntSet(allPlaces, getDailyHauntDate())).slice(0, 3)
  const initialTag = PLACE_TAGS.includes(query.tag as PlaceTag) ? (query.tag as PlaceTag) : null
  const markets = getCommittedMarkets()
  const research = getZillowResearchMeta()
  const authEnabled =
    Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
    Boolean(process.env.CLERK_SECRET_KEY)

  return (
    <ExploreClient
      places={allPlaces}
      markets={markets}
      dailyPlaces={dailyPlaces}
      dailyDate={formatDailyHauntDate()}
      generatedAt={research.generatedAt}
      authEnabled={authEnabled}
      focusSearch={query.focus === "search"}
      initialTag={initialTag}
      initialZip={query.zip ?? null}
    />
  )
}
