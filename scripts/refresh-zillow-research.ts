import { writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { downloadZillowResearch, FEATURED_METROS, storeZillowResearch, ZILLOW_RESEARCH_SOURCE } from "../lib/data/zillow-research"
import { places } from "../lib/seed"

const SEED_ZIPS = [...new Set(places.flatMap((place) => (place.zip ? [place.zip] : [])))].sort()
const refreshAll = process.argv.includes("--all")

async function main() {
  const snapshots = refreshAll
    ? await downloadZillowResearch({ geographies: ["Zip", "Metro"] })
    : (
        await Promise.all([
          downloadZillowResearch({ geographies: ["Zip"], regionIds: SEED_ZIPS }),
          downloadZillowResearch({ geographies: ["Metro"], regionNames: FEATURED_METROS }),
        ])
      ).flat()

  const zipSnapshots = Object.fromEntries(
    snapshots
      .filter((snapshot) => snapshot.geography === "zip" && SEED_ZIPS.includes(snapshot.regionId))
      .map((snapshot) => [snapshot.regionId, snapshot]),
  )
  const metroSnapshots = Object.fromEntries(
    snapshots
      .filter((snapshot) => snapshot.geography === "metro" && FEATURED_METROS.includes(snapshot.regionName))
      .map((snapshot) => [snapshot.regionId, snapshot]),
  )

  await writeFile(
    resolve(process.cwd(), "data/zillow-research.json"),
    `${JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        source: ZILLOW_RESEARCH_SOURCE,
        snapshots: zipSnapshots,
        metros: metroSnapshots,
      },
      null,
      2,
    )}\n`,
  )

  const storage = await storeZillowResearch(snapshots)
  console.log(
    `Refreshed ${snapshots.length} Zillow Research snapshots; committed ${Object.keys(zipSnapshots).length} seed ZIPs and ${Object.keys(metroSnapshots).length} metros; ${
      storage.skipped ? "Supabase not configured" : `stored ${storage.stored} rows in Supabase`
    }.`,
  )
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
