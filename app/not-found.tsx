import Link from "next/link"
import { ArrowLeft, Ghost } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="grid min-h-[calc(100vh-8rem)] place-items-center px-4 text-center">
      <div className="max-w-xl">
        <Ghost className="mx-auto size-10 text-[#a65030]" />
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#a65030]">404 · A vanished place</p>
        <h1 className="mt-3 font-serif text-6xl leading-[0.9] tracking-[-0.04em]">This house won’t be found.</h1>
        <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-[#68695f]">Some doors close. There are plenty of strange and beautiful ones still open in Explore.</p>
        <Button asChild className="mt-7 rounded-full"><Link href="/"><ArrowLeft />Return to Explore</Link></Button>
      </div>
    </main>
  )
}
