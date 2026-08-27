import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { auth } from "@clerk/nextjs/server"
import { PlaceCard } from "@/components/place-card"
import { Button } from "@/components/ui/button"
import { findCoven } from "@/lib/data"
import { getAuthor } from "@/lib/seed"

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const result = await findCoven(id)
  return { title: result?.coven.title ?? "Coven", description: result?.coven.description }
}

export default async function CovenPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const authEnabled =
    Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
    Boolean(process.env.CLERK_SECRET_KEY)
  const viewerId = authEnabled ? (await auth()).userId : null
  const result = await findCoven(id, viewerId)
  if (!result) notFound()
  const owner = getAuthor(result.coven.ownerId)

  return (
    <main className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6 sm:py-12">
      <Button asChild variant="ghost" className="-ml-3 rounded-full">
        <Link href={`/profile/${owner.username}`}><ArrowLeft />{owner.displayName}</Link>
      </Button>
      <header className="max-w-4xl py-10 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#a65030]">A coven kept by {owner.displayName}</p>
        <h1 className="mt-3 font-serif text-6xl leading-none tracking-[-0.04em] sm:text-8xl">{result.coven.title}</h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#62635a]">{result.coven.description}</p>
        <p className="mt-4 text-xs font-medium uppercase tracking-[0.13em] text-[#77776d]">{result.places.length} gathered places</p>
      </header>
      <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 xl:columns-4">
        {result.places.map((place) => <PlaceCard key={place.id} place={place} authEnabled={authEnabled} />)}
      </div>
    </main>
  )
}
