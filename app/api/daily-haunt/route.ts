import { auth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"
import { getDailyHauntDate, previousCalendarDate } from "@/lib/daily-haunt"
import { createAdminSupabaseClient } from "@/lib/supabase"

export async function POST() {
  if (!process.env.CLERK_SECRET_KEY) {
    return NextResponse.json({ streak: 0, demo: true })
  }
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Sign in to keep a streak." }, { status: 401 })
  const supabase = createAdminSupabaseClient()
  if (!supabase) return NextResponse.json({ streak: 1, persisted: false })

  const today = getDailyHauntDate()
  const { error } = await supabase
    .from("daily_haunt_visits")
    .upsert({ user_id: userId, visit_date: today }, { onConflict: "user_id,visit_date" })
  if (error) {
    console.error("Daily Haunt visit failed", error)
    return NextResponse.json({ error: "Could not update the streak." }, { status: 500 })
  }

  const { data } = await supabase
    .from("daily_haunt_visits")
    .select("visit_date")
    .eq("user_id", userId)
    .lte("visit_date", today)
    .order("visit_date", { ascending: false })
    .limit(366)

  let expected = today
  let streak = 0
  for (const visit of data ?? []) {
    if (visit.visit_date !== expected) break
    streak += 1
    expected = previousCalendarDate(expected)
  }

  return NextResponse.json({ streak, persisted: true })
}
