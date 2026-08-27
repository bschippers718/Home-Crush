import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { auth } from "@clerk/nextjs/server"
import { PlaceCard } from "@/components/place-card"
import { findCoven } from "@/lib/data"
import { getCommittedMarkets } from "@/lib/data/zillow-research"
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
  const marketByZip = new Map(
    getCommittedMarkets()
      .filter((market) => market.geography === "zip")
      .map((market) => [market.regionId, market]),
  )

  return (
    <main className="mx-auto max-w-[1200px] border-x border-[#2a2a2c]">
      <Link href={`/profile/${owner.username}`} className="flex items-center gap-2 border-b border-[#2a2a2c] px-4 py-3 text-[9px] uppercase tracking-[0.1em] text-[#8f8f94] hover:text-[#d6ff3c]">
        <ArrowLeft className="size-3" />{owner.displayName}
      </Link>
      <header className="grid border-b border-[#2a2a2c] md:grid-cols-[1fr_360px]">
        <div className="p-5 sm:p-8">
          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#d6ff3c]">Coven / {result.places.length} pins / keeper {owner.displayName}</p>
          <h1 className="mt-4 font-serif text-6xl font-extrabold uppercase leading-[.82] tracking-[-0.07em] sm:text-8xl">{result.coven.title}</h1>
        </div>
        <p className="border-t border-[#2a2a2c] p-5 text-[10px] uppercase leading-relaxed tracking-[0.07em] text-[#8f8f94] md:border-l md:border-t-0 md:p-7">{result.coven.description}</p>
      </header>
      {result.places.map((place, index) => <PlaceCard key={place.id} place={place} market={place.zip ? marketByZip.get(place.zip) : undefined} authEnabled={authEnabled} index={index} />)}
    </main>
  )
}
