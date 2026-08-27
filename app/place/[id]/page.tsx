import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ExternalLink, MapPin, Ruler, Sparkles } from "lucide-react"
import { Reactions } from "@/components/reactions"
import { SaveButton } from "@/components/save-button"
import { ShareButton } from "@/components/share-button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { findPlace } from "@/lib/data"
import { getListingOverlay, getZillowOutboundUrl } from "@/lib/data/listings"
import { getZillowResearchByZip, ZILLOW_RESEARCH_ATTRIBUTION, ZILLOW_RESEARCH_SOURCE } from "@/lib/data/zillow-research"

const formatCurrency = (value?: number) => value == null ? "—" : `$${Math.round(value).toLocaleString()}`
const formatNumber = (value?: number) => value == null ? "—" : Math.round(value).toLocaleString()

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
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
  const zillowUrl = getZillowOutboundUrl(place.address)
  const author = place.author
  const authEnabled =
    Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
    Boolean(process.env.CLERK_SECRET_KEY)

  return (
    <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Button asChild variant="ghost" className="-ml-3 rounded-full">
          <Link href="/"><ArrowLeft />Back to explore</Link>
        </Button>
        <div className="flex items-center gap-2">
          <ShareButton title={place.title} />
          <SaveButton placeId={place.id} authEnabled={authEnabled} />
        </div>
      </div>

      <section className="grid gap-3 lg:grid-cols-[1.45fr_.75fr]">
        <div className="overflow-hidden rounded-[1.5rem] bg-[#ddd6c8]">
          <Image src={place.photos[0]} alt={place.title} width={1600} height={1100} priority className="h-full max-h-[760px] w-full object-cover" />
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
          {place.photos.slice(1, 3).map((photo, index) => (
            <div key={photo} className="overflow-hidden rounded-[1.5rem] bg-[#ddd6c8]">
              <Image src={photo} alt={`${place.title}, view ${index + 2}`} width={900} height={650} className="h-full min-h-52 w-full object-cover" />
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-12 py-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,.6fr)] lg:py-16">
        <div>
          <div className="mb-5 flex flex-wrap gap-2">
            {place.tags.map((tag) => (
              <Link key={tag} href={`/?tag=${encodeURIComponent(tag)}`} className="rounded-full bg-[#e3ded3] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.13em]">
                {tag}
              </Link>
            ))}
          </div>
          <h1 className="max-w-4xl font-serif text-5xl leading-[0.98] tracking-[-0.035em] sm:text-7xl">{place.title}</h1>
          <p className="mt-4 flex items-center gap-2 text-sm text-[#6b6c62]"><MapPin className="size-4" />{place.location}</p>
          <p className="mt-8 max-w-3xl font-serif text-2xl leading-relaxed text-[#42443e] sm:text-3xl">{place.story}</p>

          <dl className="mt-10 grid max-w-2xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-black/10 bg-black/10 sm:grid-cols-4">
            {[
              ["Built", place.yearBuilt ?? "Unknown"],
              ["Inside", place.sqft ? `${place.sqft.toLocaleString()} sq ft` : "Unmeasured"],
              ["Outside", place.lotSize ?? "Just enough"],
              ["Saves", place.savedCount.toLocaleString()],
            ].map(([label, value]) => (
              <div key={label} className="bg-[#f4f0e8] p-4">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#77776d]">{label}</dt>
                <dd className="mt-1 text-sm font-medium">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-12 flex items-center gap-4 border-t border-black/10 pt-7">
            <Avatar className="size-12">
              <AvatarImage src={author.avatarUrl} alt={author.displayName} />
              <AvatarFallback>{author.displayName.slice(0, 2)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-xs text-[#77776d]">Found and shared by</p>
              <Link href={`/profile/${author.username}`} className="font-medium hover:underline">{author.displayName}</Link>
            </div>
          </div>
        </div>

        <aside className="space-y-5">
          {listing && (
            <div className="rounded-2xl border border-[#a65030]/25 bg-[#ead9cd] p-5">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.13em] text-[#8d452b]"><Sparkles className="size-4" />{listing.status}</p>
              <p className="mt-2 font-serif text-3xl">${listing.price.toLocaleString()}</p>
              {listing.agent && <p className="mt-1 text-sm text-[#6b574d]">Agent · {listing.agent}</p>}
              <p className="mt-3 text-[11px] leading-relaxed text-[#79675f]">Optional address snapshot from RentCast. Verify details with the named agent.</p>
            </div>
          )}

          {place.lat && place.lng && (
            <Link href={`/map?place=${encodeURIComponent(place.id)}`} className="group block overflow-hidden rounded-2xl border border-black/10 bg-[#d9ddcf]">
              <div className="map-grid relative h-56">
                <span className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#a65030] text-white shadow-xl transition group-hover:scale-110">
                  <MapPin />
                </span>
              </div>
              <div className="flex items-center justify-between bg-[#ebe7de] p-4 text-sm font-medium">
                Approximate location <span className="text-[#77776d]">{place.lat.toFixed(2)}, {place.lng.toFixed(2)}</span>
              </div>
            </Link>
          )}

          <div className="rounded-2xl border border-black/10 p-5 text-sm leading-relaxed text-[#65665d]">
            <Ruler className="mb-3 size-5 text-[#a65030]" />
            Haunt is a collection of community finds and editorial examples—not a real estate catalog. Addresses are optional and locations may be approximate.
          </div>

          <div className="rounded-2xl border border-black/10 p-5">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#a65030]">How does it hit you?</p>
            <Reactions placeId={place.id} authEnabled={authEnabled} />
          </div>

          {market && (
            <div className="rounded-2xl border border-black/10 bg-[#e6e3d7] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#68705e]">ZIP {market.regionId} market snapshot</p>
                  <p className="mt-1 text-xs text-[#73746b]">Aggregate market context · {market.asOf}</p>
                </div>
                <span className="rounded-full border border-black/10 px-2 py-1 text-[9px] uppercase tracking-wider">Research data</span>
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div><dt className="text-[10px] text-[#77776d]">Typical value</dt><dd className="mt-1 font-serif text-xl">{formatCurrency(market.typicalValue)}</dd></div>
                <div><dt className="text-[10px] text-[#77776d]">For sale</dt><dd className="mt-1 font-serif text-xl">{formatNumber(market.forSaleInventory)}</dd></div>
                <div><dt className="text-[10px] text-[#77776d]">New listings</dt><dd className="mt-1 font-serif text-xl">{formatNumber(market.newListings)}</dd></div>
                <div><dt className="text-[10px] text-[#77776d]">Median list price</dt><dd className="mt-1 font-serif text-xl">{formatCurrency(market.medianListPrice)}</dd></div>
                <div><dt className="text-[10px] text-[#77776d]">Days to pending</dt><dd className="mt-1 font-serif text-xl">{formatNumber(market.daysToPending)}</dd></div>
              </dl>
              <a href={ZILLOW_RESEARCH_SOURCE} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-1 text-[10px] font-medium text-[#62685a] underline underline-offset-2">
                {ZILLOW_RESEARCH_ATTRIBUTION} <ExternalLink className="size-3" />
              </a>
              <p className="mt-2 text-[10px] leading-relaxed text-[#77776d]">ZHVI is a typical market value, not an appraisal for this home. Counts are aggregate ZIP-level series, not Haunt inventory.</p>
            </div>
          )}

          {zillowUrl && (
            <Button asChild variant="outline" className="w-full rounded-full">
              <a href={zillowUrl} target="_blank" rel="noreferrer" title="Opens an outbound address search; Haunt does not fetch this page">Search this address on Zillow <ExternalLink /></a>
            </Button>
          )}
        </aside>
      </section>
    </main>
  )
}
