"use client"

import { ClerkProvider } from "@clerk/nextjs"
import { shadcn } from "@clerk/ui/themes"

export function AuthShell({
  enabled,
  children,
}: {
  enabled: boolean
  children: React.ReactNode
}) {
  if (!enabled) return children

  return (
    <ClerkProvider
      appearance={{
        theme: shadcn,
        variables: { colorPrimary: "#c8643b", borderRadius: "0.5rem" },
      }}
    >
      {children}
    </ClerkProvider>
  )
}
