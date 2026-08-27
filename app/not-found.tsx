import Link from "next/link"
import { ArrowLeft, Ghost } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="grid min-h-[calc(100vh-8rem)] place-items-center px-4 text-center">
      <div className="max-w-xl">
        <Ghost className="mx-auto size-10 text-[#d6ff3c]" />
        <p className="mt-5 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#d6ff3c]">404 / Signal lost</p>
        <h1 className="mt-3 font-serif text-6xl font-extrabold uppercase leading-[0.82] tracking-[-0.07em]">House not found.</h1>
        <p className="mx-auto mt-5 max-w-md text-[10px] uppercase leading-relaxed text-[#8f8f94]">The pin moved or the link is dead.</p>
        <Button asChild className="mt-7"><Link href="/"><ArrowLeft />Market feed</Link></Button>
      </div>
    </main>
  )
}
