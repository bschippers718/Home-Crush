import { auth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"
import { createAdminSupabaseClient } from "@/lib/supabase"

const reactionIds = ["live_here", "haunts_me", "film_here", "too_much"] as const
type ReactionId = (typeof reactionIds)[number]

function countReactions(rows: Array<{ reaction: ReactionId }>) {
  const counts: Record<ReactionId, number> = { live_here: 0, haunts_me: 0, film_here: 0, too_much: 0 }
  for (const row of rows) counts[row.reaction] += 1
  return counts
}

export async function GET(request: Request) {
  const placeId = new URL(request.url).searchParams.get("placeId")
  if (!placeId) return NextResponse.json({ error: "A place is required." }, { status: 400 })
  const supabase = createAdminSupabaseClient()
  if (!supabase) return NextResponse.json({ counts: countReactions([]) })

  const { data, error } = await supabase.from("place_reactions").select("user_id,reaction").eq("place_id", placeId)
  if (error) {
    console.error("Reaction read failed", error)
    return NextResponse.json({ counts: countReactions([]) })
  }

  let userId: string | null = null
  if (process.env.CLERK_SECRET_KEY) userId = (await auth()).userId
  const rows = (data ?? []) as Array<{ user_id: string; reaction: ReactionId }>
  return NextResponse.json({
    counts: countReactions(rows),
    selected: rows.find((row) => row.user_id === userId)?.reaction,
  })
}

export async function POST(request: Request) {
  if (!process.env.CLERK_SECRET_KEY) {
    return NextResponse.json({ error: "Authentication is not configured." }, { status: 503 })
  }
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Sign in to react." }, { status: 401 })
  const { placeId, reaction } = (await request.json()) as { placeId?: string; reaction?: ReactionId }
  if (!placeId || !reaction || !reactionIds.includes(reaction)) {
    return NextResponse.json({ error: "Choose a valid reaction." }, { status: 400 })
  }
  const supabase = createAdminSupabaseClient()
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 })

  const { data: existing } = await supabase
    .from("place_reactions")
    .select("reaction")
    .eq("place_id", placeId)
    .eq("user_id", userId)
    .maybeSingle()

  let selected: ReactionId | undefined = reaction
  if (existing?.reaction === reaction) {
    await supabase.from("place_reactions").delete().eq("place_id", placeId).eq("user_id", userId)
    selected = undefined
  } else {
    const { error } = await supabase
      .from("place_reactions")
      .upsert({ place_id: placeId, user_id: userId, reaction }, { onConflict: "place_id,user_id" })
    if (error) {
      console.error("Reaction write failed", error)
      return NextResponse.json({ error: "Could not save reaction." }, { status: 500 })
    }
  }

  const { data } = await supabase.from("place_reactions").select("reaction").eq("place_id", placeId)
  return NextResponse.json({ counts: countReactions((data ?? []) as Array<{ reaction: ReactionId }>), selected })
}
