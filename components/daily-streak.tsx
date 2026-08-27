"use client"

import { useEffect, useState } from "react"
import { Flame } from "lucide-react"
import { useAuth } from "@clerk/nextjs"

function SignedInStreak() {
  const { isSignedIn, isLoaded } = useAuth()
  const [streak, setStreak] = useState<number>()

  useEffect(() => {
    if (!isSignedIn) return
    fetch("/api/daily-haunt", { method: "POST" })
      .then((response) => response.json())
      .then((data: { streak?: number }) => setStreak(data.streak))
      .catch(() => setStreak(undefined))
  }, [isSignedIn])

  if (!isLoaded) return null
  if (!isSignedIn) return <p className="text-[9px] uppercase tracking-[0.08em] text-[#6f6f74]">Sign in to record streak</p>
  if (!streak) return <p className="text-[9px] uppercase tracking-[0.08em] text-[#6f6f74]">Opening set…</p>

  return (
    <p className="inline-flex items-center gap-2 border border-[#d6ff3c] px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#d6ff3c]">
      <Flame className="size-4 fill-current" />
      {streak} day streak
    </p>
  )
}

export function DailyStreak({ authEnabled }: { authEnabled: boolean }) {
  if (!authEnabled) {
    return <p className="text-[9px] uppercase tracking-[0.08em] text-[#6f6f74]">Local set / no streak</p>
  }
  return <SignedInStreak />
}
