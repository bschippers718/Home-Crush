import committedData from "@/data/zillow-research.json"
import { createAdminSupabaseClient, createPublicSupabaseClient } from "@/lib/supabase"

export type ZillowResearchSnapshot = {
  geography: "zip" | "metro"
  regionId: string
  regionName: string
  state?: string
  asOf: string
  typicalValue?: number
  forSaleInventory?: number
  newListings?: number
  medianListPrice?: number
  daysToPending?: number
}

type MetricKey =
  | "typicalValue"
  | "forSaleInventory"
  | "newListings"
  | "medianListPrice"
  | "daysToPending"

type Geography = "Zip" | "Metro"
type CommittedZillowData = {
  generatedAt: string
  source: string
  snapshots: Record<string, ZillowResearchSnapshot>
  metros?: Record<string, ZillowResearchSnapshot>
}

const METRICS: Array<{ key: MetricKey; directory: string; slug: string }> = [
  { key: "typicalValue", directory: "zhvi", slug: "zhvi_uc_sfrcondo_tier_0.33_0.67_sm_sa_month" },
  { key: "forSaleInventory", directory: "invt_fs", slug: "invt_fs_uc_sfrcondo_sm_month" },
  { key: "newListings", directory: "new_listings", slug: "new_listings_uc_sfrcondo_sm_month" },
  { key: "medianListPrice", directory: "mlp", slug: "mlp_uc_sfrcondo_sm_month" },
  { key: "daysToPending", directory: "mean_doz_pending", slug: "mean_doz_pending_uc_sfrcondo_sm_month" },
]

export const ZILLOW_RESEARCH_SOURCE = "https://www.zillow.com/research/data/"
export const ZILLOW_RESEARCH_ATTRIBUTION = "Data provided by Zillow Research"
export const FEATURED_METROS = [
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

const committed = committedData as CommittedZillowData

export function getCommittedMarkets() {
  return [
    ...Object.values(committed.snapshots),
    ...Object.values(committed.metros ?? {}),
  ]
}

export function getZillowResearchMeta() {
  const markets = getCommittedMarkets()
  return {
    generatedAt: committed.generatedAt,
    asOf: markets.map((market) => market.asOf).sort().at(-1) ?? "—",
  }
}

function csvUrl(metric: (typeof METRICS)[number], geography: Geography) {
  return `https://files.zillowstatic.com/research/public_csvs/${metric.directory}/${geography}_${metric.slug}.csv`
}

function parseCsvLine(line: string) {
  const values: string[] = []
  let value = ""
  let quoted = false

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index]
    if (character === '"') {
      if (quoted && line[index + 1] === '"') {
        value += '"'
        index += 1
      } else {
        quoted = !quoted
      }
    } else if (character === "," && !quoted) {
      values.push(value)
      value = ""
    } else {
      value += character
    }
  }
  values.push(value)
  return values
}

async function parseMetricResponse(
  response: Response,
  metric: MetricKey,
  geography: Geography,
  wantedRegionIds?: Set<string>,
  wantedRegionNames?: Set<string>,
) {
  const results: Array<ZillowResearchSnapshot & Partial<Record<MetricKey, number>>> = []
  let headers: string[] | undefined
  let dateIndexes: Array<{ header: string; index: number }> = []
  let regionNameIndex = -1
  let regionIdIndex = -1
  let stateIndex = -1

  function processLine(line: string) {
    if (!headers) {
      headers = parseCsvLine(line)
      dateIndexes = headers
        .map((header, index) => ({ header, index }))
        .filter(({ header }) => /^\d{4}-\d{2}-\d{2}$/.test(header))
        .reverse()
      regionNameIndex = headers.indexOf("RegionName")
      regionIdIndex = headers.indexOf("RegionID")
      stateIndex = headers.indexOf("State")
      return
    }
    const columns = parseCsvLine(line)
    const rawRegionId = geography === "Zip" ? columns[regionNameIndex]?.padStart(5, "0") : columns[regionIdIndex]
    const regionName = columns[regionNameIndex] || rawRegionId
    if (
      !rawRegionId ||
      (wantedRegionIds && !wantedRegionIds.has(rawRegionId)) ||
      (wantedRegionNames && !wantedRegionNames.has(regionName))
    ) return

    const latest = dateIndexes.find(({ index }) => columns[index] && Number.isFinite(Number(columns[index])))
    if (!latest) return

    results.push({
      geography: geography.toLowerCase() as "zip" | "metro",
      regionId: rawRegionId,
      regionName,
      state: columns[stateIndex] || undefined,
      asOf: latest.header,
      [metric]: Number(columns[latest.index]),
    })
  }

  if (!response.body) throw new Error("Zillow Research response had no body.")
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ""
  while (true) {
    const { value, done } = await reader.read()
    buffer += decoder.decode(value, { stream: !done })
    const lines = buffer.split(/\r?\n/)
    buffer = lines.pop() ?? ""
    for (const line of lines) if (line) processLine(line)
    if (done) break
  }
  if (buffer) processLine(buffer)
  return results
}

export async function downloadZillowResearch({
  geographies = ["Zip", "Metro"],
  regionIds,
  regionNames,
}: {
  geographies?: Geography[]
  regionIds?: string[]
  regionNames?: string[]
} = {}) {
  const wanted = regionIds ? new Set(regionIds) : undefined
  const wantedNames = regionNames ? new Set(regionNames) : undefined
  const snapshots = new Map<string, ZillowResearchSnapshot>()

  await Promise.all(
    geographies.flatMap((geography) =>
      METRICS.map(async (metric) => {
        const url = csvUrl(metric, geography)
        const response = await fetch(url, { headers: { "User-Agent": "Haunt Zillow Research refresh/1.0" } })
        if (!response.ok) throw new Error(`Zillow Research download failed (${response.status}): ${url}`)
        const rows = await parseMetricResponse(response, metric.key, geography, wanted, wantedNames)

        for (const row of rows) {
          const key = `${row.geography}:${row.regionId}`
          const current = snapshots.get(key)
          snapshots.set(key, {
            ...current,
            ...row,
            asOf: current?.asOf && current.asOf > row.asOf ? current.asOf : row.asOf,
          })
        }
      }),
    ),
  )

  return [...snapshots.values()]
}

export async function storeZillowResearch(snapshots: ZillowResearchSnapshot[]) {
  const supabase = createAdminSupabaseClient()
  if (!supabase) return { stored: 0, skipped: true }

  for (let index = 0; index < snapshots.length; index += 500) {
    const chunk = snapshots.slice(index, index + 500).map((snapshot) => ({
      geography: snapshot.geography,
      region_id: snapshot.regionId,
      region_name: snapshot.regionName,
      state: snapshot.state,
      as_of: snapshot.asOf,
      typical_value: snapshot.typicalValue,
      for_sale_inventory: snapshot.forSaleInventory,
      new_listings: snapshot.newListings,
      median_list_price: snapshot.medianListPrice,
      days_to_pending: snapshot.daysToPending,
      refreshed_at: new Date().toISOString(),
    }))
    const { error } = await supabase
      .from("zillow_market_snapshots")
      .upsert(chunk, { onConflict: "geography,region_id" })
    if (error) throw error
  }

  return { stored: snapshots.length, skipped: false }
}

export async function getZillowResearchByZip(zip?: string): Promise<ZillowResearchSnapshot | null> {
  if (!zip) return null
  const normalized = zip.padStart(5, "0")
  const supabase = createPublicSupabaseClient()

  if (supabase) {
    const { data } = await supabase
      .from("zillow_market_snapshots")
      .select("*")
      .eq("geography", "zip")
      .eq("region_id", normalized)
      .maybeSingle()
    if (data) {
      return {
        geography: "zip",
        regionId: data.region_id,
        regionName: data.region_name,
        state: data.state ?? undefined,
        asOf: data.as_of,
        typicalValue: data.typical_value ?? undefined,
        forSaleInventory: data.for_sale_inventory ?? undefined,
        newListings: data.new_listings ?? undefined,
        medianListPrice: data.median_list_price ?? undefined,
        daysToPending: data.days_to_pending ?? undefined,
      }
    }
  }

  return (
    committed.snapshots[normalized] ?? null
  )
}
