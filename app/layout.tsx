import type { Metadata } from "next"
import { IBM_Plex_Mono, Syne } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { AuthShell } from "@/components/auth-shell"
import { MobileTabBar } from "@/components/mobile-tab-bar"
import { SiteHeader } from "@/components/site-header"
import { getZillowResearchMeta } from "@/lib/data/zillow-research"
import "./globals.css"

const display = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  weight: ["700", "800"],
})
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-plex-mono",
  weight: ["400", "500", "600"],
})

export const metadata: Metadata = {
  title: {
    default: "HAUNT — Zillow market tape + social pins",
    template: "%s · Haunt",
  },
  description: "Official Zillow Research market data with outbound social pins for houses that stay with you.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const authEnabled =
    Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
    Boolean(process.env.CLERK_SECRET_KEY)
  const research = getZillowResearchMeta()

  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`} data-scroll-behavior="smooth">
      <body className="pb-16 md:pb-0">
        <AuthShell enabled={authEnabled}>
          <SiteHeader authEnabled={authEnabled} research={research} />
          {children}
          <MobileTabBar />
          <Analytics />
        </AuthShell>
      </body>
    </html>
  )
}