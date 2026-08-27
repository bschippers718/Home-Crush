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
        variables: { colorPrimary: "#d6ff3c", colorBackground: "#0d0d0f", colorForeground: "#f2f2f0", borderRadius: "0" },
      }}
    >
      {children}
    </ClerkProvider>
  )
}
