"use client"

import { useEffect, useState } from "react"
import { useAuth, useClerk } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"

function DemoFollowButton() {
  const [following, setFollowing] = useState(false)
  return (
    <Button className="rounded-full" variant={following ? "outline" : "default"} onClick={() => setFollowing(!following)}>
      {following ? "Following" : "Follow"}
    </Button>
  )
}

function ClerkFollowButton({ profileId }: { profileId: string }) {
  const { isSignedIn } = useAuth()
  const { openSignIn } = useClerk()
  const [following, setFollowing] = useState(false)

  useEffect(() => {
    if (!isSignedIn) return
    fetch(`/api/follows?profileId=${encodeURIComponent(profileId)}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((result: { following?: boolean } | null) => setFollowing(Boolean(result?.following)))
      .catch(() => undefined)
  }, [isSignedIn, profileId])

  async function toggle() {
    if (!isSignedIn) return openSignIn()
    const response = await fetch("/api/follows", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId }),
    })
    if (response.ok) {
      const result = (await response.json()) as { following: boolean }
      setFollowing(result.following)
    }
  }

  return (
    <Button className="rounded-full" variant={following ? "outline" : "default"} onClick={toggle}>
      {following ? "Following" : "Follow"}
    </Button>
  )
}

export function FollowButton({ profileId, authEnabled }: { profileId: string; authEnabled: boolean }) {
  return authEnabled ? <ClerkFollowButton profileId={profileId} /> : <DemoFollowButton />
}
