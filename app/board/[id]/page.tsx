import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { PlaceCard } from "@/components/place-card"
import { Button } from "@/components/ui/button"
import { findBoard } from "@/lib/data"
import { getAuthor } from "@/lib/seed"

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const result = await findBoard(id)
  return { title: result?.board.title ?? "Board", description: result?.board.description }
}

export default async function BoardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const result = await findBoard(id)
  if (!result) notFound()
  const owner = getAuthor(result.board.ownerId)
  const authEnabled =
    Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
    Boolean(process.env.CLERK_SECRET_KEY)

  return (
    <main className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6 sm:py-12">
      <Button asChild variant="ghost" className="-ml-3 rounded-full">
        <Link href={`/profile/${owner.username}`}><ArrowLeft />{owner.displayName}</Link>
      </Button>
      <header className="max-w-4xl py-10 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#a65030]">A board by {owner.displayName}</p>
        <h1 className="mt-3 font-serif text-6xl leading-none tracking-[-0.04em] sm:text-8xl">{result.board.title}</h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#62635a]">{result.board.description}</p>
        <p className="mt-4 text-xs font-medium uppercase tracking-[0.13em] text-[#77776d]">{result.places.length} saved places</p>
      </header>
      <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 xl:columns-4">
        {result.places.map((place) => <PlaceCard key={place.id} place={place} authEnabled={authEnabled} />)}
      </div>
    </main>
  )
}
