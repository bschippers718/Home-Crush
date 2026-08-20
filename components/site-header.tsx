import Link from "next/link"
import { Compass, Map, Plus, Search } from "lucide-react"
import { AuthControls } from "@/components/auth-controls"
import { Button } from "@/components/ui/button"

export function SiteHeader({ authEnabled }: { authEnabled: boolean }) {
  return (
    <header className="sticky top-0 z-50 border-b border-black/10 bg-[#f4f0e8]/92 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-3 px-4 sm:px-6">
        <Link href="/" className="mr-auto flex items-center gap-2.5" aria-label="Home Crush home">
          <span className="grid size-8 place-items-center rounded-full bg-[#272b24] text-sm font-semibold text-[#f4f0e8]">HC</span>
          <span className="font-serif text-xl tracking-tight">Home Crush</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          <Button asChild variant="ghost" size="sm"><Link href="/"><Compass />Explore</Link></Button>
          <Button asChild variant="ghost" size="sm"><Link href="/map"><Map />Map</Link></Button>
          <Button asChild variant="ghost" size="sm"><Link href="/?focus=search"><Search />Search</Link></Button>
        </nav>

        <Button asChild size="sm" variant="outline" className="hidden rounded-full sm:inline-flex">
          <Link href="/post"><Plus />Post a find</Link>
        </Button>
        <AuthControls enabled={authEnabled} />
      </div>
    </header>
  )
}
