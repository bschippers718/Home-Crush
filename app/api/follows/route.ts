import { auth, currentUser } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"
import { createAdminSupabaseClient } from "@/lib/supabase"

export async function GET(request: Request) {
  if (!process.env.CLERK_SECRET_KEY) {
    return NextResponse.json({ error: "Authentication is not configured." }, { status: 503 })
  }
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Sign in to view follows." }, { status: 401 })
  const profileId = new URL(request.url).searchParams.get("profileId")
  if (!profileId) return NextResponse.json({ error: "A profile is required." }, { status: 400 })

  const supabase = createAdminSupabaseClient()
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 })
  const { data } = await supabase
    .from("follows")
    .select("follower_id")
    .eq("follower_id", userId)
    .eq("following_id", profileId)
    .maybeSingle()

  return NextResponse.json({ following: Boolean(data) })
}

export async function POST(request: Request) {
  if (!process.env.CLERK_SECRET_KEY) {
    return NextResponse.json({ error: "Authentication is not configured." }, { status: 503 })
  }
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Sign in to follow people." }, { status: 401 })

  const { profileId } = (await request.json()) as { profileId?: string }
  if (!profileId || profileId === userId) {
    return NextResponse.json({ error: "Choose another profile." }, { status: 400 })
  }
  const supabase = createAdminSupabaseClient()
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 })

  const user = await currentUser()
  await supabase.from("profiles").upsert({
    clerk_id: userId,
    username: user?.username ?? `neighbor-${userId.slice(-8).toLowerCase()}`,
    display_name: user?.fullName ?? user?.firstName ?? "Haunt neighbor",
    avatar_url: user?.imageUrl,
  })

  const { data: existing } = await supabase.from("follows").select("follower_id").eq("follower_id", userId).eq("following_id", profileId).maybeSingle()
  if (existing) {
    await supabase.from("follows").delete().eq("follower_id", userId).eq("following_id", profileId)
    return NextResponse.json({ following: false })
  }

  const { error } = await supabase.from("follows").insert({ follower_id: userId, following_id: profileId })
  if (error) return NextResponse.json({ error: "Could not follow this person." }, { status: 500 })
  return NextResponse.json({ following: true })
}
