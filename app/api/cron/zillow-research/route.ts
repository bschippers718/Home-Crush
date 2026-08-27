import { downloadZillowResearch, storeZillowResearch } from "@/lib/data/zillow-research"
import { places } from "@/lib/seed"

export const maxDuration = 300

const SEED_ZIPS = [...new Set(places.flatMap((place) => (place.zip ? [place.zip] : [])))]
const FEATURED_METROS = [
  "New York, NY",
  "Los Angeles, CA",
  "Chicago, IL",
  "Dallas, TX",
  "Houston, TX",
  "Washington, DC",
  "Miami, FL",
  "Philadelphia, PA",
  "Atlanta, GA",
  "Phoenix, AZ",
]

export async function GET(request: Request) {
  if (!process.env.CRON_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const [zipSnapshots, metroSnapshots] = await Promise.all([
      downloadZillowResearch({ geographies: ["Zip"], regionIds: SEED_ZIPS }),
      downloadZillowResearch({ geographies: ["Metro"], regionNames: FEATURED_METROS }),
    ])
    const snapshots = [...zipSnapshots, ...metroSnapshots]
    const result = await storeZillowResearch(snapshots)
    if (result.skipped) return Response.json({ error: "Supabase is not configured." }, { status: 503 })
    return Response.json({ ok: true, refreshed: result.stored, at: new Date().toISOString() })
  } catch (error) {
    console.error("Zillow Research cron failed", error)
    return Response.json({ error: "Refresh failed." }, { status: 500 })
  }
}
