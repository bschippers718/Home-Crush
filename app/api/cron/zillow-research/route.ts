import { downloadZillowResearch, storeZillowResearch } from "@/lib/data/zillow-research"

export const maxDuration = 300

export async function GET(request: Request) {
  if (!process.env.CRON_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const snapshots = await downloadZillowResearch({ geographies: ["Zip", "Metro"] })
    const result = await storeZillowResearch(snapshots)
    if (result.skipped) return Response.json({ error: "Supabase is not configured." }, { status: 503 })
    return Response.json({ ok: true, refreshed: result.stored, at: new Date().toISOString() })
  } catch (error) {
    console.error("Zillow Research cron failed", error)
    return Response.json({ error: "Refresh failed." }, { status: 500 })
  }
}
