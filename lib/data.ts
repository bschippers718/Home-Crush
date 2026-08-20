import { covens, getCoven as getSeedCoven, getPlace as getSeedPlace, getProfile as getSeedProfile, places, profiles } from "@/lib/seed"
import { createPublicSupabaseClient } from "@/lib/supabase"
import type { Coven, Place, Profile } from "@/lib/types"

type PlaceRow = {
  id: string
  author_id: string
  title: string
  story: string
  address: string | null
  zip: string | null
  lat: number | null
  lng: number | null
  tags: Place["tags"]
  year_built: number | null
  sqft: number | null
  lot_size: string | null
  source: "seed" | "community"
  cover_url: string
  created_at: string
  profiles?: { username: string } | null
  place_photos?: Array<{ url: string }>
}

function rowToPlace(row: PlaceRow): Place {
  return {
    id: row.id,
    authorId: row.author_id,
    title: row.title,
    story: row.story,
    location: row.address?.split(",").at(-1)?.trim() || "Somewhere remarkable",
    address: row.address ?? undefined,
    zip: row.zip ?? undefined,
    lat: row.lat ?? undefined,
    lng: row.lng ?? undefined,
    tags: row.tags,
    yearBuilt: row.year_built ?? undefined,
    sqft: row.sqft ?? undefined,
    lotSize: row.lot_size ?? undefined,
    source: row.source,
    coverUrl: row.cover_url,
    photos: row.place_photos?.map((photo) => photo.url) ?? [row.cover_url],
    savedCount: 0,
    publishedAt: row.created_at,
  }
}

export async function listPlaces(): Promise<Place[]> {
  const supabase = createPublicSupabaseClient()
  if (!supabase) return places

  const { data, error } = await supabase
    .from("places")
    .select("*, place_photos(url)")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(100)

  if (error || !data?.length) return places
  return (data as PlaceRow[]).map(rowToPlace)
}

export async function findPlace(id: string): Promise<Place | undefined> {
  const seeded = getSeedPlace(id)
  if (seeded) return seeded

  const supabase = createPublicSupabaseClient()
  if (!supabase) return undefined

  const { data, error } = await supabase
    .from("places")
    .select("*, place_photos(url)")
    .eq("id", id)
    .eq("is_published", true)
    .maybeSingle()

  return error || !data ? undefined : rowToPlace(data as PlaceRow)
}

export async function findProfile(username: string): Promise<Profile | undefined> {
  const seeded = getSeedProfile(username)
  if (seeded) return seeded

  const supabase = createPublicSupabaseClient()
  if (!supabase) return undefined

  const { data } = await supabase.from("profiles").select("*").eq("username", username).maybeSingle()
  if (!data) return undefined

  return {
    id: data.clerk_id,
    clerkId: data.clerk_id,
    username: data.username,
    displayName: data.display_name,
    bio: data.bio ?? "",
    avatarUrl: data.avatar_url ?? "",
    followers: 0,
    following: 0,
  }
}

export async function findCoven(id: string): Promise<{ coven: Coven; places: Place[] } | undefined> {
  const seeded = getSeedCoven(id)
  if (seeded) {
    return { coven: seeded, places: seeded.placeIds.flatMap((placeId) => getSeedPlace(placeId) ?? []) }
  }

  const supabase = createPublicSupabaseClient()
  if (!supabase) return undefined
  const { data } = await supabase
    .from("covens")
    .select("id, owner_id, title, description, coven_saves(places(*, place_photos(url)))")
    .eq("id", id)
    .eq("is_public", true)
    .maybeSingle()

  if (!data) return undefined
  const saves = data.coven_saves as unknown as Array<{ places: PlaceRow | PlaceRow[] | null }>
  const savedPlaces = (saves ?? []).flatMap((save) => {
    const place = Array.isArray(save.places) ? save.places[0] : save.places
    return place ? [rowToPlace(place)] : []
  })

  return {
    coven: {
      id: data.id,
      ownerId: data.owner_id,
      title: data.title,
      description: data.description ?? "",
      placeIds: savedPlaces.map((place) => place.id),
    },
    places: savedPlaces,
  }
}

export async function listCovens(ownerId: string): Promise<Coven[]> {
  const seeded = covens.filter((coven) => coven.ownerId === ownerId)
  const supabase = createPublicSupabaseClient()
  if (!supabase) return seeded

  const { data } = await supabase
    .from("covens")
    .select("id, owner_id, title, description, coven_saves(place_id)")
    .eq("owner_id", ownerId)
    .eq("is_public", true)
    .order("created_at", { ascending: false })

  if (!data?.length) return seeded
  return data.map((coven) => ({
    id: coven.id,
    ownerId: coven.owner_id,
    title: coven.title,
    description: coven.description ?? "",
    placeIds: (coven.coven_saves ?? []).map((save: { place_id: string }) => save.place_id),
  }))
}

export { covens, profiles }
