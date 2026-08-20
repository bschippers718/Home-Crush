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
  if (!isSignedIn) return <p className="text-xs text-[#696a61]">Sign in to keep your daily streak.</p>
  if (!streak) return <p className="text-xs text-[#696a61]">Opening today’s ritual…</p>

  return (
    <p className="inline-flex items-center gap-2 rounded-full bg-[#2c3029] px-4 py-2 text-xs font-semibold text-[#f4f0e8]">
      <Flame className="size-4 fill-[#c8643b] text-[#c8643b]" />
      {streak} day streak
    </p>
  )
}

export function DailyStreak({ authEnabled }: { authEnabled: boolean }) {
  if (!authEnabled) {
    return <p className="text-xs text-[#696a61]">Demo ritual · Sign in to keep a streak.</p>
  }
  return <SignedInStreak />
}
