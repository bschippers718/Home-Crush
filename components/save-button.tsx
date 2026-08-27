"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Bookmark } from "lucide-react"
import { useAuth, useClerk } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

function DemoSaveButton({ placeId, compact }: { placeId: string; compact?: boolean }) {
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const savedPlaces = JSON.parse(localStorage.getItem("haunt-saves") ?? "[]") as string[]
    setSaved(savedPlaces.includes(placeId))
  }, [placeId])

  function toggle() {
    const savedPlaces = JSON.parse(localStorage.getItem("haunt-saves") ?? "[]") as string[]
    const next = saved ? savedPlaces.filter((id) => id !== placeId) : [...savedPlaces, placeId]
    localStorage.setItem("haunt-saves", JSON.stringify(next))
    setSaved(!saved)
  }

  return (
    <SaveButtonView saved={saved} compact={compact} onClick={toggle} title="Gather in your demo coven" />
  )
}

function ClerkSaveButton({ placeId, compact }: { placeId: string; compact?: boolean }) {
  const { isSignedIn } = useAuth()
  const { openSignIn } = useClerk()
  const [saved, setSaved] = useState(false)
  const [open, setOpen] = useState(false)
  const [covens, setCovens] = useState<Array<{ id: string; title: string; isPublic: boolean; saved: boolean }>>([])
  const [username, setUsername] = useState<string>()

  async function loadState() {
    const response = await fetch(`/api/saves?placeId=${encodeURIComponent(placeId)}`)
    if (!response.ok) return
    const result = (await response.json()) as {
      covens: Array<{ id: string; title: string; isPublic: boolean; saved: boolean }>
      savedCovenIds: string[]
      username?: string
    }
    setCovens(result.covens)
    setSaved(result.savedCovenIds.length > 0)
    setUsername(result.username)
  }

  useEffect(() => {
    if (isSignedIn) void loadState()
  }, [isSignedIn, placeId])

  async function toggle(covenId?: string, createPrivate = false) {
    const response = await fetch("/api/saves", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ placeId, covenId, createPrivate }),
    })
    if (!response.ok) return
    const result = (await response.json()) as {
      saved: boolean
      covenId: string
      covenSaved: boolean
    }
    setSaved(result.saved)
    if (createPrivate) {
      await loadState()
    } else {
      setCovens((current) =>
        current.map((coven) =>
          coven.id === result.covenId ? { ...coven, saved: result.covenSaved } : coven,
        ),
      )
    }
  }

  function handleOpen(next: boolean) {
    if (next && !isSignedIn) {
      openSignIn()
      return
    }
    setOpen(next)
  }

  return (
    <Popover open={open} onOpenChange={handleOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          size={compact ? "icon" : "sm"}
          variant={saved ? "default" : "secondary"}
          className={cn("shadow-sm", compact && "size-9")}
          aria-pressed={saved}
          title="Gather in a coven"
        >
          <Bookmark className={cn(saved && "fill-current")} />
          {!compact && (saved ? "Gathered" : "Save to coven")}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 border-[#2a2a2c] bg-[#0d0d0f] p-2">
        <p className="px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#d6ff3c]">Choose a coven</p>
        {covens.map((coven) => (
          <button
            key={coven.id}
            type="button"
            onClick={() => void toggle(coven.id)}
            className="flex w-full items-center justify-between border-b border-[#2a2a2c] px-2 py-2.5 text-left text-[10px] uppercase hover:bg-[#161618]"
          >
            <span>{coven.title}<span className="ml-1 text-[8px] text-[#6f6f74]">{coven.isPublic ? "Public" : "Private"}</span></span>
            <Bookmark className={cn("size-4", coven.saved && "fill-current text-[#d6ff3c]")} />
          </button>
        ))}
        {!covens.some((coven) => coven.title === "Private favorites") && (
          <button type="button" onClick={() => void toggle(undefined, true)} className="w-full px-2 py-2.5 text-left text-[10px] uppercase hover:bg-[#161618]">
            Create “Private favorites”
          </button>
        )}
        {username && (
          <Link href={`/profile/${username}`} className="mt-1 block border-t border-[#2a2a2c] px-2 pt-2 text-[9px] uppercase text-[#d6ff3c] hover:underline">
            View your covens
          </Link>
        )}
      </PopoverContent>
    </Popover>
  )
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
      className={cn("shadow-sm", compact && "size-9")}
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
