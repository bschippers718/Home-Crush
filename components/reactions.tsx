"use client"

import { useEffect, useState } from "react"
import { Flame } from "lucide-react"
import { useAuth, useClerk } from "@clerk/nextjs"

const REACTIONS = [
  { id: "live_here", label: "I’d live here" },
  { id: "haunts_me", label: "This haunts me" },
  { id: "film_here", label: "I’d film here" },
  { id: "too_much", label: "Too much" },
] as const

type ReactionId = (typeof REACTIONS)[number]["id"]
type Counts = Record<ReactionId, number>

const emptyCounts = (): Counts => ({ live_here: 0, haunts_me: 0, film_here: 0, too_much: 0 })

function ReactionGrid({
  counts,
  selected,
  onSelect,
}: {
  counts: Counts
  selected?: ReactionId
  onSelect: (reaction: ReactionId) => void
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {REACTIONS.map((reaction) => (
        <button
          key={reaction.id}
          onClick={() => onSelect(reaction.id)}
          aria-pressed={selected === reaction.id}
          className={`border px-3 py-3 text-left text-[9px] font-medium uppercase tracking-[0.06em] transition ${
            selected === reaction.id
              ? "border-[#d6ff3c] bg-[#d6ff3c] text-[#070708]"
              : "border-[#2a2a2c] bg-[#0d0d0f] text-[#a0a0a5] hover:border-[#5a5a5e]"
          }`}
        >
          <span className="block">{reaction.label}</span>
          <span className="mt-1 block text-[8px] tabular-nums opacity-60">{counts[reaction.id]}</span>
        </button>
      ))}
    </div>
  )
}

function DemoReactions({ placeId }: { placeId: string }) {
  const [selected, setSelected] = useState<ReactionId>()
  const [counts, setCounts] = useState(emptyCounts)

  function choose(reaction: ReactionId) {
    setCounts((current) => {
      const next = { ...current }
      if (selected) next[selected] = Math.max(0, next[selected] - 1)
      if (selected !== reaction) next[reaction] += 1
      return next
    })
    const next = selected === reaction ? undefined : reaction
    setSelected(next)
    if (next) localStorage.setItem(`haunt-reaction:${placeId}`, next)
    else localStorage.removeItem(`haunt-reaction:${placeId}`)
  }

  useEffect(() => {
    const saved = localStorage.getItem(`haunt-reaction:${placeId}`) as ReactionId | null
    if (saved && REACTIONS.some((reaction) => reaction.id === saved)) {
      setSelected(saved)
      setCounts((current) => ({ ...current, [saved]: 1 }))
    }
  }, [placeId])

  return <ReactionGrid counts={counts} selected={selected} onSelect={choose} />
}

function ClerkReactions({ placeId }: { placeId: string }) {
  const { isSignedIn } = useAuth()
  const { openSignIn } = useClerk()
  const [selected, setSelected] = useState<ReactionId>()
  const [counts, setCounts] = useState(emptyCounts)

  useEffect(() => {
    fetch(`/api/reactions?placeId=${encodeURIComponent(placeId)}`)
      .then((response) => response.json())
      .then((data: { counts?: Counts; selected?: ReactionId }) => {
        if (data.counts) setCounts(data.counts)
        setSelected(data.selected)
      })
      .catch(() => undefined)
  }, [placeId])

  async function choose(reaction: ReactionId) {
    if (!isSignedIn) return openSignIn()
    const response = await fetch("/api/reactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ placeId, reaction }),
    })
    if (!response.ok) return
    const data = (await response.json()) as { counts: Counts; selected?: ReactionId }
    setCounts(data.counts)
    setSelected(data.selected)
  }

  return <ReactionGrid counts={counts} selected={selected} onSelect={choose} />
}

export function Reactions({ placeId, authEnabled }: { placeId: string; authEnabled: boolean }) {
  return authEnabled ? <ClerkReactions placeId={placeId} /> : <DemoReactions placeId={placeId} />
}

function CompactReactionButton({
  selected,
  onClick,
}: {
  selected: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-[8px] font-medium uppercase tracking-[0.06em] transition ${
        selected ? "border-[#d6ff3c] bg-[#d6ff3c] text-[#070708]" : "border-[#2a2a2c] bg-[#0d0d0f] text-[#77777c] hover:text-[#d6ff3c]"
      }`}
    >
      <Flame className={`size-3.5 ${selected ? "fill-current" : ""}`} />
      This haunts me
    </button>
  )
}

function DemoCompactReaction({ placeId }: { placeId: string }) {
  const [selected, setSelected] = useState(false)

  useEffect(() => {
    setSelected(localStorage.getItem(`haunt-reaction:${placeId}`) === "haunts_me")
  }, [placeId])

  function toggle() {
    const next = !selected
    setSelected(next)
    if (next) localStorage.setItem(`haunt-reaction:${placeId}`, "haunts_me")
    else localStorage.removeItem(`haunt-reaction:${placeId}`)
  }

  return <CompactReactionButton selected={selected} onClick={toggle} />
}

function ClerkCompactReaction({ placeId }: { placeId: string }) {
  const { isSignedIn } = useAuth()
  const { openSignIn } = useClerk()
  const [selected, setSelected] = useState(false)

  async function toggle() {
    if (!isSignedIn) {
      openSignIn()
      return
    }
    const response = await fetch("/api/reactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ placeId, reaction: "haunts_me" }),
    })
    if (!response.ok) return
    const result = (await response.json()) as { selected?: ReactionId }
    setSelected(result.selected === "haunts_me")
  }

  return <CompactReactionButton selected={selected} onClick={toggle} />
}

export function CompactHauntReaction({
  placeId,
  authEnabled,
}: {
  placeId: string
  authEnabled: boolean
}) {
  return authEnabled ? <ClerkCompactReaction placeId={placeId} /> : <DemoCompactReaction placeId={placeId} />
}
