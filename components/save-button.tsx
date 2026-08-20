"use client"

import { useEffect, useState } from "react"
import { Bookmark } from "lucide-react"
import { useAuth, useClerk } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

function DemoSaveButton({ placeId, compact }: { placeId: string; compact?: boolean }) {
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const savedPlaces = JSON.parse(localStorage.getItem("home-crush-saves") ?? "[]") as string[]
    setSaved(savedPlaces.includes(placeId))
  }, [placeId])

  function toggle() {
    const savedPlaces = JSON.parse(localStorage.getItem("home-crush-saves") ?? "[]") as string[]
    const next = saved ? savedPlaces.filter((id) => id !== placeId) : [...savedPlaces, placeId]
    localStorage.setItem("home-crush-saves", JSON.stringify(next))
    setSaved(!saved)
  }

  return (
    <SaveButtonView saved={saved} compact={compact} onClick={toggle} title="Save to your demo board" />
  )
}

function ClerkSaveButton({ placeId, compact }: { placeId: string; compact?: boolean }) {
  const { isSignedIn } = useAuth()
  const { openSignIn } = useClerk()
  const [saved, setSaved] = useState(false)

  async function toggle() {
    if (!isSignedIn) {
      openSignIn()
      return
    }
    const response = await fetch("/api/saves", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ placeId }),
    })
    if (response.ok) setSaved(!saved)
  }

  return <SaveButtonView saved={saved} compact={compact} onClick={toggle} title="Save to a board" />
}

function SaveButtonView({
  saved,
  compact,
  onClick,
  title,
}: {
  saved: boolean
  compact?: boolean
  onClick: () => void
  title: string
}) {
  return (
    <Button
      type="button"
      size={compact ? "icon" : "sm"}
      variant={saved ? "default" : "secondary"}
      className={cn("rounded-full shadow-sm", compact && "size-9")}
      onClick={onClick}
      aria-pressed={saved}
      title={title}
    >
      <Bookmark className={cn(saved && "fill-current")} />
      {!compact && (saved ? "Saved" : "Save")}
    </Button>
  )
}

export function SaveButton({
  placeId,
  authEnabled,
  compact,
}: {
  placeId: string
  authEnabled: boolean
  compact?: boolean
}) {
  return authEnabled ? (
    <ClerkSaveButton placeId={placeId} compact={compact} />
  ) : (
    <DemoSaveButton placeId={placeId} compact={compact} />
  )
}
