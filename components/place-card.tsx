import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { CompactHauntReaction } from "@/components/reactions"
import { SaveButton } from "@/components/save-button"
import type { ZillowResearchSnapshot } from "@/lib/data/zillow-research"
import type { Place } from "@/lib/types"

const money = (value?: number) => value == null ? "—" : `$${Math.round(value).toLocaleString()}`
const count = (value?: number) => value == null ? "—" : Math.round(value).toLocaleString()

export function PlaceCard({
  place,
  market,
  authEnabled,
  index,
}: {
  place: Place
  market?: ZillowResearchSnapshot
  authEnabled: boolean
  index: number
}) {
  return (
    <article className="border-x border-t border-[#2a2a2c] bg-[#070708] last:border-b">
      <div className="flex items-center justify-between border-b border-[#2a2a2c] px-3 py-2 text-[9px] uppercase tracking-[0.12em] text-[#8f8f94] sm:px-5">
        <span>{place.source === "seed" ? "Editorial pin" : "Community pin"} / {String(index + 1).padStart(3, "0")}</span>
        <span>{place.location} / ZIP {place.zip ?? "—"}</span>
      </div>

      <div className="relative">
        <Link href={`/place/${place.id}`} className="block">
          <Image
            src={place.coverUrl}
            alt={place.title}
            width={1600}
            height={900}
            sizes="(max-width: 1280px) 100vw, 1200px"
            className="aspect-[16/9] w-full object-cover saturate-[.82] transition duration-500 hover:saturate-100"
            priority={index === 0}
          />
          <span className="absolute right-3 top-3 grid size-10 place-items-center border border-[#f2f2f0] bg-[#070708] text-[#d6ff3c] sm:right-5 sm:top-5">
            <ArrowUpRight className="size-4" />
          </span>
        </Link>
        <div className="absolute bottom-3 right-3 sm:bottom-5 sm:right-5">
          <SaveButton placeId={place.id} authEnabled={authEnabled} compact />
        </div>
      </div>

      <dl className="grid grid-cols-3 border-y border-[#2a2a2c] bg-[#0d0d0f]">
        <div className="border-r border-[#2a2a2c] p-3 sm:p-4">
          <dt className="text-[8px] uppercase tracking-[0.12em] text-[#77777c]">ZHVI typical</dt>
          <dd className="mt-1 text-xs font-semibold text-[#d6ff3c] sm:text-sm">{money(market?.typicalValue)}</dd>
        </div>
        <div className="border-r border-[#2a2a2c] p-3 sm:p-4">
          <dt className="text-[8px] uppercase tracking-[0.12em] text-[#77777c]">For sale inv.</dt>
          <dd className="mt-1 text-xs font-semibold sm:text-sm">{count(market?.forSaleInventory)}</dd>
        </div>
        <div className="p-3 sm:p-4">
          <dt className="text-[8px] uppercase tracking-[0.12em] text-[#77777c]">New listings</dt>
          <dd className="mt-1 text-xs font-semibold sm:text-sm">{count(market?.newListings)}</dd>
        </div>
      </dl>

      <div className="grid gap-5 p-4 sm:grid-cols-[1fr_.7fr] sm:p-6">
        <div>
          <div className="mb-2 flex flex-wrap gap-x-3 text-[8px] font-semibold uppercase tracking-[0.12em] text-[#d6ff3c]">
            {place.tags.map((tag) => <span key={tag}>{tag}</span>)}
          </div>
          <Link href={`/place/${place.id}`}>
            <h2 className="font-serif text-3xl font-extrabold uppercase leading-[.88] tracking-[-0.055em] sm:text-5xl">{place.title}</h2>
          </Link>
        </div>
        <div className="flex flex-col justify-between gap-4">
          <p className="line-clamp-3 text-xs leading-relaxed text-[#aaaab0]">{place.story}</p>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link href={`/profile/${place.author.username}`} className="text-[9px] uppercase tracking-[0.1em] text-[#77777c] hover:text-[#d6ff3c]">
              Pin by {place.author.displayName}
            </Link>
            <CompactHauntReaction placeId={place.id} authEnabled={authEnabled} />
          </div>
        </div>
      </div>
    </article>
  )
}
