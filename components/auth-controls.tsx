"use client"

import Link from "next/link"
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"

export function AuthControls({ enabled }: { enabled: boolean }) {
  if (!enabled) {
    return (
      <Button asChild size="sm" className="rounded-full">
        <Link href="/post">Demo mode</Link>
      </Button>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <Show when="signed-out">
        <SignInButton mode="modal">
          <Button variant="ghost" size="sm">Sign in</Button>
        </SignInButton>
        <SignUpButton mode="modal">
          <Button size="sm" className="rounded-full">Join</Button>
        </SignUpButton>
      </Show>
      <Show when="signed-in">
        <UserButton />
      </Show>
    </div>
  )
}
