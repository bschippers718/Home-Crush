import { writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { downloadZillowResearch, storeZillowResearch, ZILLOW_RESEARCH_SOURCE } from "../lib/data/zillow-research"
import { places } from "../lib/seed"

const SEED_ZIPS = [...new Set(places.flatMap((place) => (place.zip ? [place.zip] : [])))].sort()
const refreshAll = process.argv.includes("--all")

async function main() {
  const snapshots = await downloadZillowResearch(
    refreshAll
      ? { geographies: ["Zip", "Metro"] }
      : { geographies: ["Zip"], regionIds: SEED_ZIPS },
  )

  const zipSnapshots = Object.fromEntries(
    snapshots
      .filter((snapshot) => snapshot.geography === "zip" && SEED_ZIPS.includes(snapshot.regionId))
      .map((snapshot) => [snapshot.regionId, snapshot]),
  )

  await writeFile(
    resolve(process.cwd(), "data/zillow-research.json"),
    `${JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        source: ZILLOW_RESEARCH_SOURCE,
        snapshots: zipSnapshots,
      },
      null,
      2,
    )}\n`,
  )

  const storage = await storeZillowResearch(snapshots)
  console.log(
    `Refreshed ${snapshots.length} Zillow Research snapshots; committed ${Object.keys(zipSnapshots).length} seed ZIPs; ${
      storage.skipped ? "Supabase not configured" : `stored ${storage.stored} rows in Supabase`
    }.`,
  )
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
