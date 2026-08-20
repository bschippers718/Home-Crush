import { auth, currentUser } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"
import { createAdminSupabaseClient } from "@/lib/supabase"

export async function POST(request: Request) {
  if (!process.env.CLERK_SECRET_KEY) {
    return NextResponse.json({ error: "Authentication is not configured." }, { status: 503 })
  }
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Sign in to save places." }, { status: 401 })

  const supabase = createAdminSupabaseClient()
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 })

  const { placeId } = (await request.json()) as { placeId?: string }
  if (!placeId) return NextResponse.json({ error: "A place is required." }, { status: 400 })

  const user = await currentUser()
  await supabase.from("profiles").upsert({
    clerk_id: userId,
    username: user?.username ?? `neighbor-${userId.slice(-8).toLowerCase()}`,
    display_name: user?.fullName ?? user?.firstName ?? "Haunt neighbor",
    avatar_url: user?.imageUrl,
  })

  let { data: coven } = await supabase.from("covens").select("id").eq("owner_id", userId).eq("title", "My favorites").maybeSingle()
  if (!coven) {
    const created = await supabase
      .from("covens")
      .insert({ owner_id: userId, title: "My favorites", description: "Places I want to remember." })
      .select("id")
      .single()
    coven = created.data
  }
  if (!coven) return NextResponse.json({ error: "Could not create a coven." }, { status: 500 })

  const { data: existing } = await supabase.from("coven_saves").select("coven_id").eq("coven_id", coven.id).eq("place_id", placeId).maybeSingle()
  if (existing) {
    await supabase.from("coven_saves").delete().eq("coven_id", coven.id).eq("place_id", placeId)
    return NextResponse.json({ saved: false })
  }

  const { error } = await supabase.from("coven_saves").insert({ coven_id: coven.id, place_id: placeId, saved_by: userId })
  if (error) return NextResponse.json({ error: "Could not save this place." }, { status: 500 })
  return NextResponse.json({ saved: true })
}
