import type { Place } from "@/lib/types"
import { createAdminSupabaseClient } from "@/lib/supabase"

export const DAILY_HAUNT_TIME_ZONE = "America/New_York"

export function getDailyHauntDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: DAILY_HAUNT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date)
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return `${values.year}-${values.month}-${values.day}`
}

export function formatDailyHauntDate(date = new Date()) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: DAILY_HAUNT_TIME_ZONE,
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date)
}

function hashDate(value: string) {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function random(seed: number) {
  let state = seed
  return () => {
    state += 0x6d2b79f5
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

export function pickDailyHaunt(places: Place[], date = getDailyHauntDate()) {
  const shuffled = [...places].sort((a, b) => a.id.localeCompare(b.id))
  const nextRandom = random(hashDate(`haunt:${date}`))

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(nextRandom() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]]
  }

  return shuffled.slice(0, 7)
}

export async function getDailyHauntSet(places: Place[], date = getDailyHauntDate()) {
  const supabase = createAdminSupabaseClient()
  if (!supabase) return pickDailyHaunt(places, date)

  const { data } = await supabase
    .from("daily_haunt_sets")
    .select("place_ids")
    .eq("haunt_date", date)
    .maybeSingle()

  if (data?.place_ids?.length) {
    const byId = new Map(places.map((place) => [place.id, place]))
    const persisted = (data.place_ids as string[]).flatMap((id) => byId.get(id) ?? [])
    if (persisted.length === 7) return persisted
  }

  const selected = pickDailyHaunt(places, date)
  const { error } = await supabase
    .from("daily_haunt_sets")
    .upsert(
      { haunt_date: date, place_ids: selected.map((place) => place.id) },
      { onConflict: "haunt_date" },
    )
  if (error) console.error("Daily Haunt set persistence failed", error)
  return selected
}

export function previousCalendarDate(date: string) {
  const value = new Date(`${date}T12:00:00Z`)
  value.setUTCDate(value.getUTCDate() - 1)
  return value.toISOString().slice(0, 10)
}
