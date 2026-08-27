import type { Metadata } from "next"
import { Cormorant_Garamond, DM_Sans } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { AuthShell } from "@/components/auth-shell"
import { MobileTabBar } from "@/components/mobile-tab-bar"
import { SiteHeader } from "@/components/site-header"
import "./globals.css"

const sans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" })
const serif = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
})

export const metadata: Metadata = {
  title: {
    default: "Haunt — Houses that stay with you.",
    template: "%s · Haunt",
  },
  description: "Houses that stay with you. Explore and share unique, weird, and beautiful places.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const authEnabled =
    Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
    Boolean(process.env.CLERK_SECRET_KEY)

  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`} data-scroll-behavior="smooth">
      <body className="pb-16 md:pb-0">
        <AuthShell enabled={authEnabled}>
          <SiteHeader authEnabled={authEnabled} />
          {children}
          <MobileTabBar />
          <Analytics />
        </AuthShell>
      </body>
    </html>
  )
}