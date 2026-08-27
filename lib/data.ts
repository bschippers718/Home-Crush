import { covens, getAuthor, getCoven as getSeedCoven, getPlace as getSeedPlace, getProfile as getSeedProfile, places, profiles } from "@/lib/seed"
import { createAdminSupabaseClient, createPublicSupabaseClient } from "@/lib/supabase"
import type { Coven, Place, Profile } from "@/lib/types"

type PlaceRow = {
  id: string
  author_id: string
  title: string
  story: string
  location: string | null
  address: string | null
  outbound_zillow_url: string | null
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
  profiles?: ProfileRow | ProfileRow[] | null
  place_photos?: Array<{ url: string; sort_order?: number }>
}

type ProfileRow = {
  clerk_id: string
  username: string
  display_name: string
  bio: string | null
  avatar_url: string | null
}

function rowToProfile(row: ProfileRow): Profile {
  return {
    id: row.clerk_id,
    clerkId: row.clerk_id,
    username: row.username,
    displayName: row.display_name,
    bio: row.bio ?? "",
    avatarUrl: row.avatar_url ?? "",
    followers: 0,
    following: 0,
  }
}

function rowToPlace(row: PlaceRow): Place {
  const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles
  const photos = row.place_photos
    ?.toSorted((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((photo) => photo.url)

  return {
    id: row.id,
    authorId: row.author_id,
    author: profile ? rowToProfile(profile) : getAuthor(row.author_id),
    title: row.title,
    story: row.story,
    location: row.location || "Somewhere remarkable",
    address: row.address ?? undefined,
    outboundZillowUrl: row.outbound_zillow_url ?? undefined,
    zip: row.zip ?? undefined,
    lat: row.lat ?? undefined,
    lng: row.lng ?? undefined,
    tags: row.tags,
    yearBuilt: row.year_built ?? undefined,
    sqft: row.sqft ?? undefined,
    lotSize: row.lot_size ?? undefined,
    source: row.source,
    coverUrl: row.cover_url,
    photos: photos?.length ? photos : [row.cover_url],
    savedCount: 0,
    publishedAt: row.created_at,
  }
}

export async function listPlaces(): Promise<Place[]> {
  const supabase = createPublicSupabaseClient()
  if (!supabase) return places

  const { data, error } = await supabase
    .from("places")
    .select("*, profiles(clerk_id,username,display_name,bio,avatar_url), place_photos(url,sort_order)")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .order("id", { ascending: true })
    .limit(100)

  if (error || !data?.length) return places
  return (data as PlaceRow[]).map(rowToPlace)
}

export async function findPlace(id: string): Promise<Place | undefined> {
  const supabase = createPublicSupabaseClient()
  if (!supabase) return getSeedPlace(id)

  const { data, error } = await supabase
    .from("places")
    .select("*, profiles(clerk_id,username,display_name,bio,avatar_url), place_photos(url,sort_order)")
    .eq("id", id)
    .eq("is_published", true)
    .maybeSingle()

  return error || !data ? getSeedPlace(id) : rowToPlace(data as PlaceRow)
}

export async function findProfile(username: string): Promise<Profile | undefined> {
  const supabase = createPublicSupabaseClient()
  if (!supabase) return getSeedProfile(username)

  const { data } = await supabase.from("profiles").select("*").eq("username", username).maybeSingle()
  return data ? rowToProfile(data as ProfileRow) : getSeedProfile(username)
}

export async function findCoven(id: string, viewerId?: string | null): Promise<{ coven: Coven; places: Place[] } | undefined> {
  const supabase = viewerId ? createAdminSupabaseClient() : createPublicSupabaseClient()
  if (!supabase) {
    const seeded = getSeedCoven(id)
    return seeded
      ? { coven: seeded, places: seeded.placeIds.flatMap((placeId) => getSeedPlace(placeId) ?? []) }
      : undefined
  }
  let query = supabase
    .from("covens")
    .select("id, owner_id, title, description, coven_saves(places(*, profiles(clerk_id,username,display_name,bio,avatar_url), place_photos(url,sort_order)))")
    .eq("id", id)
  query = viewerId
    ? query.or(`is_public.eq.true,owner_id.eq.${viewerId}`)
    : query.eq("is_public", true)
  const { data } = await query.maybeSingle()

  if (!data) {
    const seeded = getSeedCoven(id)
    return seeded
      ? { coven: seeded, places: seeded.placeIds.flatMap((placeId) => getSeedPlace(placeId) ?? []) }
      : undefined
  }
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

export async function listCovens(ownerId: string, includePrivate = false): Promise<Coven[]> {
  const seeded = covens.filter((coven) => coven.ownerId === ownerId)
  const supabase = includePrivate ? createAdminSupabaseClient() : createPublicSupabaseClient()
  if (!supabase) return seeded

  let query = supabase
    .from("covens")
    .select("id, owner_id, title, description, coven_saves(place_id)")
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false })
  if (!includePrivate) query = query.eq("is_public", true)
  const { data } = await query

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
