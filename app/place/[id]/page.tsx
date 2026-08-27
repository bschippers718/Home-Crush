import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ExternalLink, MapPin } from "lucide-react"
import { Reactions } from "@/components/reactions"
import { SaveButton } from "@/components/save-button"
import { ShareButton } from "@/components/share-button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { findPlace } from "@/lib/data"
import { getListingOverlay, getZillowOutboundUrl } from "@/lib/data/listings"
import { getZillowResearchByZip, ZILLOW_RESEARCH_ATTRIBUTION, ZILLOW_RESEARCH_SOURCE } from "@/lib/data/zillow-research"

const money = (value?: number) => value == null ? "—" : `$${Math.round(value).toLocaleString()}`
const count = (value?: number) => value == null ? "—" : Math.round(value).toLocaleString()

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const place = await findPlace(id)
  return { title: place?.title ?? "Place not found", description: place?.story }
}

export default async function PlacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const place = await findPlace(id)
  if (!place) notFound()

  const [listing, market] = await Promise.all([
    getListingOverlay(place.address),
    getZillowResearchByZip(place.zip),
  ])
  const zillowUrl = place.outboundZillowUrl ?? getZillowOutboundUrl(place.address)
  const authEnabled =
    Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
    Boolean(process.env.CLERK_SECRET_KEY)

  return (
    <main className="mx-auto max-w-[1600px] border-x border-[#2a2a2c]">
      <div className="flex items-center justify-between border-b border-[#2a2a2c] px-4 py-3 text-[9px] uppercase tracking-[0.1em]">
        <Link href="/" className="inline-flex items-center gap-2 text-[#8f8f94] hover:text-[#d6ff3c]"><ArrowLeft className="size-3" />Market feed</Link>
        <div className="flex gap-2"><ShareButton title={place.title} /><SaveButton placeId={place.id} authEnabled={authEnabled} /></div>
      </div>

      <header className="grid border-b border-[#2a2a2c] lg:grid-cols-[1fr_320px]">
        <div className="p-5 sm:p-8">
          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#d6ff3c]">
            {place.source === "seed" ? "Editorial pin" : "Community pin"} / ZIP {place.zip ?? "—"} / {place.location}
          </p>
          <h1 className="mt-4 max-w-6xl font-serif text-5xl font-extrabold uppercase leading-[.82] tracking-[-0.07em] sm:text-8xl">{place.title}</h1>
        </div>
        <div className="border-t border-[#2a2a2c] p-5 text-[10px] uppercase leading-relaxed tracking-[0.07em] text-[#8f8f94] lg:border-l lg:border-t-0 lg:p-7">
          Built {place.yearBuilt ?? "—"}<br />
          Interior {place.sqft ? `${place.sqft.toLocaleString()} sq ft` : "—"}<br />
          Site {place.lotSize ?? "—"}<br />
          <span className="mt-2 flex flex-wrap gap-x-2">
            {place.tags.map((tag) => <Link key={tag} href={`/?tag=${encodeURIComponent(tag)}#feed`} className="text-[#d6ff3c] hover:underline">{tag}</Link>)}
          </span>
        </div>
      </header>

      <section className="grid border-b border-[#2a2a2c] lg:grid-cols-[1.55fr_.75fr]">
        <div className="relative min-h-[55vh] border-b border-[#2a2a2c] lg:border-b-0 lg:border-r">
          <Image src={place.photos[0]} alt={place.title} fill priority sizes="(max-width: 1024px) 100vw, 68vw" className="object-cover" />
        </div>
        <div className="grid min-h-[55vh] grid-cols-2 lg:grid-cols-1">
          {place.photos.slice(1, 3).map((photo, index) => (
            <div key={photo} className="relative min-h-56 border-r border-[#2a2a2c] last:border-r-0 lg:border-b lg:border-r-0 lg:last:border-b-0">
              <Image src={photo} alt={`${place.title}, view ${index + 2}`} fill sizes="(max-width: 1024px) 50vw, 32vw" className="object-cover" />
            </div>
          ))}
        </div>
      </section>

      {market && (
        <section className="border-b border-[#2a2a2c]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2a2a2c] bg-[#d6ff3c] px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#070708]">
            <span>Zillow Research / ZIP {market.regionId}</span>
            <span>Vintage {market.asOf} / Aggregate market data</span>
          </div>
          <dl className="grid grid-cols-2 sm:grid-cols-5">
            {[
              ["ZHVI typical", money(market.typicalValue)],
              ["For-sale inventory", count(market.forSaleInventory)],
              ["New listings", count(market.newListings)],
              ["Median list", money(market.medianListPrice)],
              ["Days to pending", count(market.daysToPending)],
            ].map(([label, value]) => (
              <div key={label} className="border-b border-r border-[#2a2a2c] p-4 last:border-r-0 sm:border-b-0">
                <dt className="text-[8px] uppercase tracking-[0.11em] text-[#6f6f74]">{label}</dt>
                <dd className="mt-2 font-serif text-2xl font-bold tracking-[-0.04em] text-[#f2f2f0]">{value}</dd>
              </div>
            ))}
          </dl>
          <a href={ZILLOW_RESEARCH_SOURCE} target="_blank" rel="noreferrer" className="block border-t border-[#2a2a2c] px-4 py-2 text-[8px] uppercase tracking-[0.1em] text-[#8f8f94] hover:text-[#d6ff3c]">
            {ZILLOW_RESEARCH_ATTRIBUTION} / ZHVI is market-level, not a property valuation <ExternalLink className="ml-1 inline size-3" />
          </a>
        </section>
      )}

      <section className="grid lg:grid-cols-[1fr_420px]">
        <div className="border-b border-[#2a2a2c] p-5 sm:p-8 lg:border-b-0 lg:border-r">
          <p className="max-w-4xl font-serif text-2xl font-bold leading-tight tracking-[-0.035em] sm:text-4xl">{place.story}</p>
          <div className="mt-10 flex items-center gap-4 border-t border-[#2a2a2c] pt-5">
            <Avatar className="size-11">
              <AvatarImage src={place.author.avatarUrl} alt={place.author.displayName} />
              <AvatarFallback>{place.author.displayName.slice(0, 2)}</AvatarFallback>
            </Avatar>
            <div className="text-[9px] uppercase tracking-[0.1em]">
              <p className="text-[#6f6f74]">Pinned by</p>
              <Link href={`/profile/${place.author.username}`} className="text-[#d6ff3c] hover:underline">{place.author.displayName}</Link>
            </div>
          </div>
        </div>

        <aside>
          <div className="border-b border-[#2a2a2c] p-5">
            <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#d6ff3c]">Reaction channel</p>
            <Reactions placeId={place.id} authEnabled={authEnabled} />
          </div>
          {place.lat != null && place.lng != null && (
            <Link href={`/map?place=${encodeURIComponent(place.id)}`} className="block border-b border-[#2a2a2c]">
              <div className="map-grid grid h-48 place-items-center bg-[#0d0d0f]"><MapPin className="size-8 text-[#d6ff3c]" /></div>
              <div className="flex justify-between border-t border-[#2a2a2c] px-4 py-2 text-[8px] uppercase tracking-[0.1em] text-[#8f8f94]">
                <span>Approximate coordinates</span><span>{place.lat.toFixed(2)} / {place.lng.toFixed(2)}</span>
              </div>
            </Link>
          )}
          {listing && (
            <div className="border-b border-[#2a2a2c] p-5 text-[9px] uppercase leading-relaxed tracking-[0.08em]">
              <span className="text-[#d6ff3c]">{listing.status}</span><br />
              {money(listing.price)} / Agent {listing.agent ?? "—"}<br />
              <span className="text-[#6f6f74]">Optional RentCast address snapshot</span>
            </div>
          )}
          {zillowUrl && (
            <a href={zillowUrl} target="_blank" rel="noreferrer" className="flex items-center justify-between bg-[#d6ff3c] px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#070708]">
              Open on Zillow <ExternalLink className="size-4" />
            </a>
          )}
        </aside>
      </section>
    </main>
  )
}
