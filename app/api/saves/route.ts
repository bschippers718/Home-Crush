import { auth, currentUser } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"
import { createAdminSupabaseClient } from "@/lib/supabase"

export async function GET(request: Request) {
  if (!process.env.CLERK_SECRET_KEY) {
    return NextResponse.json({ error: "Authentication is not configured." }, { status: 503 })
  }
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Sign in to view covens." }, { status: 401 })
  const placeId = new URL(request.url).searchParams.get("placeId")
  if (!placeId) return NextResponse.json({ error: "A place is required." }, { status: 400 })

  const supabase = createAdminSupabaseClient()
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 })

  const [{ data: covens }, { data: saves }, { data: profile }] = await Promise.all([
    supabase.from("covens").select("id,title,is_public").eq("owner_id", userId).order("created_at"),
    supabase.from("coven_saves").select("coven_id").eq("saved_by", userId).eq("place_id", placeId),
    supabase.from("profiles").select("username").eq("clerk_id", userId).maybeSingle(),
  ])
  const savedCovenIds = (saves ?? []).map((save) => save.coven_id)

  return NextResponse.json({
    covens: (covens ?? []).map((coven) => ({
      id: coven.id,
      title: coven.title,
      isPublic: coven.is_public,
      saved: savedCovenIds.includes(coven.id),
    })),
    savedCovenIds,
    username: profile?.username,
  })
}

export async function POST(request: Request) {
  if (!process.env.CLERK_SECRET_KEY) {
    return NextResponse.json({ error: "Authentication is not configured." }, { status: 503 })
  }
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Sign in to save places." }, { status: 401 })

  const supabase = createAdminSupabaseClient()
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 })

  const { placeId, covenId, createPrivate } = (await request.json()) as {
    placeId?: string
    covenId?: string
    createPrivate?: boolean
  }
  if (!placeId) return NextResponse.json({ error: "A place is required." }, { status: 400 })

  const user = await currentUser()
  await supabase.from("profiles").upsert({
    clerk_id: userId,
    username: user?.username ?? `neighbor-${userId.slice(-8).toLowerCase()}`,
    display_name: user?.fullName ?? user?.firstName ?? "Haunt neighbor",
    avatar_url: user?.imageUrl,
  })

  let targetCovenId = covenId
  if (!targetCovenId && createPrivate) {
    const { data: existing } = await supabase
      .from("covens")
      .select("id")
      .eq("owner_id", userId)
      .eq("title", "Private favorites")
      .maybeSingle()
    targetCovenId = existing?.id
  }
  if (!targetCovenId && createPrivate) {
    const created = await supabase
      .from("covens")
      .insert({
        owner_id: userId,
        title: "Private favorites",
        description: "Places I want to remember.",
        is_public: false,
      })
      .select("id")
      .single()
    targetCovenId = created.data?.id
  }
  if (!targetCovenId) return NextResponse.json({ error: "Choose a coven." }, { status: 400 })

  const { data: coven } = await supabase
    .from("covens")
    .select("id")
    .eq("id", targetCovenId)
    .eq("owner_id", userId)
    .maybeSingle()
  if (!coven) return NextResponse.json({ error: "Coven not found." }, { status: 404 })

  const { data: existing } = await supabase.from("coven_saves").select("coven_id").eq("coven_id", targetCovenId).eq("place_id", placeId).maybeSingle()
  if (existing) {
    await supabase.from("coven_saves").delete().eq("coven_id", targetCovenId).eq("place_id", placeId)
  } else {
    const { error } = await supabase.from("coven_saves").insert({ coven_id: targetCovenId, place_id: placeId, saved_by: userId })
    if (error) return NextResponse.json({ error: "Could not save this place." }, { status: 500 })
  }

  const { data: saves } = await supabase
    .from("coven_saves")
    .select("coven_id")
    .eq("saved_by", userId)
    .eq("place_id", placeId)
  const savedCovenIds = (saves ?? []).map((save) => save.coven_id)
  return NextResponse.json({
    saved: savedCovenIds.length > 0,
    savedCovenIds,
    covenId: targetCovenId,
    covenSaved: !existing,
  })
}
