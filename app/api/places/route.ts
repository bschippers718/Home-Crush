import { auth, currentUser } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"
import { createAdminSupabaseClient } from "@/lib/supabase"
import { PLACE_TAGS } from "@/lib/types"

type GeocodeResult = {
  lat: string
  lon: string
  address?: { postcode?: string }
}

function parseZillowUrl(value: string) {
  try {
    const url = new URL(value)
    if (url.protocol !== "https:" || !["zillow.com", "www.zillow.com"].includes(url.hostname)) return null
    const zpid = url.pathname.match(/\/(\d+)_zpid\/?$/)?.[1]
    const searchAddress = url.pathname.match(/^\/homes\/(.+)_rb\/?$/)?.[1]
    const detailAddress = url.pathname.match(/^\/homedetails\/([^/]+)\//)?.[1]
    const encodedAddress = searchAddress ?? detailAddress
    const address = encodedAddress
      ? decodeURIComponent(encodedAddress).replaceAll("-", " ").replace(/\s+/g, " ").trim()
      : undefined
    return { url: url.toString(), zpid, address }
  } catch {
    return null
  }
}

async function geocodeLocation(location: string, address?: string | null) {
  const url = new URL("https://nominatim.openstreetmap.org/search")
  url.searchParams.set("q", [address, location].filter(Boolean).join(", "))
  url.searchParams.set("format", "jsonv2")
  url.searchParams.set("addressdetails", "1")
  url.searchParams.set("countrycodes", "us")
  url.searchParams.set("limit", "1")

  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "Haunt/1.0 community-place-geocoder" },
      signal: AbortSignal.timeout(5_000),
    })
    if (!response.ok) return null
    const [result] = (await response.json()) as GeocodeResult[]
    if (!result) return null
    return {
      lat: Number(result.lat),
      lng: Number(result.lon),
      zip: result.address?.postcode?.match(/\b\d{5}\b/)?.[0],
    }
  } catch {
    return null
  }
}

export async function POST(request: Request) {
  if (!process.env.CLERK_SECRET_KEY) {
    return NextResponse.json({ error: "Authentication is not configured." }, { status: 503 })
  }

  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Sign in to post a find." }, { status: 401 })

  const supabase = createAdminSupabaseClient()
  if (!supabase) {
    return NextResponse.json({ error: "Supabase publishing is not configured." }, { status: 503 })
  }

  const form = await request.formData()
  const title = String(form.get("title") ?? "").trim()
  const story = String(form.get("story") ?? "").trim()
  const location = String(form.get("location") ?? "").trim()
  const submittedZillowUrl = String(form.get("zillowUrl") ?? "").trim()
  const zillow = parseZillowUrl(submittedZillowUrl)
  const explicitAddress = String(form.get("address") ?? "").trim()
  const address = explicitAddress || zillow?.address || null
  const tags = form
    .getAll("tags")
    .map(String)
    .filter((tag) => PLACE_TAGS.includes(tag as (typeof PLACE_TAGS)[number]))
  const photos = form.getAll("photos").filter((entry): entry is File => entry instanceof File && entry.size > 0)

  if (!zillow || title.length < 3 || story.length < 30 || location.length < 3 || !tags.length || !photos.length) {
    return NextResponse.json({ error: "Add a Zillow URL, title, story, town, tag, and at least one photo." }, { status: 400 })
  }
  if (photos.length > 5 || photos.some((photo) => photo.size > 10_000_000 || !["image/jpeg", "image/png", "image/webp"].includes(photo.type))) {
    return NextResponse.json({ error: "Use up to five JPG, PNG, or WebP images under 10 MB each." }, { status: 400 })
  }

  const [user, coordinates] = await Promise.all([currentUser(), geocodeLocation(location, address)])
  const zip = address?.match(/\b(\d{5})(?:-\d{4})?\b/)?.[1] ?? coordinates?.zip ?? null
  const username = user?.username ?? `neighbor-${userId.slice(-8).toLowerCase()}`
  await supabase.from("profiles").upsert({
    clerk_id: userId,
    username,
    display_name: user?.fullName ?? user?.firstName ?? "Haunt neighbor",
    avatar_url: user?.imageUrl,
  })

  const placeId = crypto.randomUUID()
  const uploaded: Array<{ url: string; path: string }> = []

  for (const [index, photo] of photos.entries()) {
    const extension = photo.name.split(".").pop()?.toLowerCase() || "jpg"
    const path = `${userId}/${placeId}/${index + 1}.${extension}`
    const { error } = await supabase.storage.from("place-photos").upload(path, photo, {
      contentType: photo.type,
      upsert: false,
    })
    if (error) return NextResponse.json({ error: "A photo could not be uploaded." }, { status: 500 })
    uploaded.push({ path, url: supabase.storage.from("place-photos").getPublicUrl(path).data.publicUrl })
  }

  const { error: placeError } = await supabase.from("places").insert({
    id: placeId,
    author_id: userId,
    title,
    story,
    location,
    address,
    outbound_zillow_url: zillow.url,
    zillow_zpid: zillow.zpid,
    zip,
    lat: coordinates?.lat,
    lng: coordinates?.lng,
    tags,
    source: "community",
    cover_url: uploaded[0].url,
    is_published: true,
  })
  if (placeError) return NextResponse.json({ error: "The find could not be saved." }, { status: 500 })

  const { error: photoError } = await supabase.from("place_photos").insert(
    uploaded.map((photo, index) => ({
      place_id: placeId,
      url: photo.url,
      storage_path: photo.path,
      sort_order: index,
    })),
  )
  if (photoError) return NextResponse.json({ error: "Photo details could not be saved." }, { status: 500 })

  return NextResponse.json({ id: placeId }, { status: 201 })
}
