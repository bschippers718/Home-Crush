import Link from "next/link"
import { AuthControls } from "@/components/auth-controls"

export function SiteHeader({
  authEnabled,
  research,
}: {
  authEnabled: boolean
  research: { generatedAt: string; asOf: string }
}) {
  const refreshed = research.generatedAt
    ? `${new Date(research.generatedAt).toISOString().slice(0, 16).replace("T", " ")}Z`
    : "—"

  return (
    <header className="sticky top-0 z-50 border-b border-[#2a2a2c] bg-[#070708] text-[#f2f2f0]">
      <div className="h-1 bg-[#d6ff3c]" />
      <div className="mx-auto flex h-14 max-w-[1800px] items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="mr-auto font-serif text-xl font-extrabold tracking-[-0.06em]" aria-label="Haunt home">
          HAUNT
        </Link>

        <div className="hidden border-x border-[#2a2a2c] px-4 py-1 text-[9px] uppercase leading-tight tracking-[0.12em] text-[#929295] lg:block">
          Zillow Research vintage <span className="text-[#d6ff3c]">{research.asOf}</span><br />
          Refreshed {refreshed}
        </div>

        <nav className="hidden items-center gap-5 text-[10px] font-semibold uppercase tracking-[0.1em] md:flex" aria-label="Primary navigation">
          <Link href="/" className="hover:text-[#d6ff3c]">Markets / Feed</Link>
          <Link href="/daily" className="hover:text-[#d6ff3c]">Daily 07</Link>
          <Link href="/map" className="hover:text-[#d6ff3c]">Map</Link>
          <Link href="/post" className="border border-[#d6ff3c] px-3 py-2 text-[#d6ff3c] hover:bg-[#d6ff3c] hover:text-[#070708]">+ Pin a house</Link>
        </nav>
        <AuthControls enabled={authEnabled} />
      </div>
    </header>
  )
}
