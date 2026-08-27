"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Search, X } from "lucide-react"
import { PlaceCard } from "@/components/place-card"
import { Input } from "@/components/ui/input"
import type { ZillowResearchSnapshot } from "@/lib/data/zillow-research"
import { ZILLOW_RESEARCH_ATTRIBUTION, ZILLOW_RESEARCH_SOURCE } from "@/lib/data/zillow-research"
import { PLACE_TAGS, type Place, type PlaceTag } from "@/lib/types"

const money = (value?: number) => value == null ? "—" : `$${Math.round(value).toLocaleString()}`
const count = (value?: number) => value == null ? "—" : Math.round(value).toLocaleString()

export function ExploreClient({
  places,
  markets,
  dailyPlaces,
  dailyDate,
  generatedAt,
  authEnabled,
  focusSearch,
  initialTag,
  initialZip,
}: {
  places: Place[]
  markets: ZillowResearchSnapshot[]
  dailyPlaces: Place[]
  dailyDate: string
  generatedAt: string
  authEnabled: boolean
  focusSearch?: boolean
  initialTag: PlaceTag | null
  initialZip: string | null
}) {
  const [query, setQuery] = useState("")
  const [activeTag, setActiveTag] = useState<PlaceTag | null>(initialTag)
  const [activeZip, setActiveZip] = useState<string | null>(initialZip)
  const zipMarkets = useMemo(() => markets.filter((market) => market.geography === "zip"), [markets])
  const metroMarkets = useMemo(() => markets.filter((market) => market.geography === "metro"), [markets])
  const marketByZip = useMemo(
    () => new Map(zipMarkets.map((market) => [market.regionId, market])),
    [zipMarkets],
  )

  useEffect(() => setActiveTag(initialTag), [initialTag])
  useEffect(() => setActiveZip(initialZip), [initialZip])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return places.filter((place) => {
      const zipMatch = !activeZip || place.zip === activeZip
      const tagMatch = !activeTag || place.tags.includes(activeTag)
      const searchMatch =
        !needle ||
        [place.title, place.story, place.location, place.zip, ...place.tags].join(" ").toLowerCase().includes(needle)
      return zipMatch && tagMatch && searchMatch
    })
  }, [activeTag, activeZip, places, query])

  function selectMarket(zip: string) {
    setActiveZip((current) => current === zip ? null : zip)
    window.requestAnimationFrame(() => document.getElementById("feed")?.scrollIntoView())
  }

  return (
    <>
      <section className="border-b border-[#2a2a2c] bg-[#070708]">
        <div className="mx-auto max-w-[1800px]">
          <div className="flex flex-col gap-3 border-b border-[#2a2a2c] px-4 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-6">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#d6ff3c]">Official aggregate data / United States</p>
              <h1 className="mt-2 font-serif text-4xl font-extrabold uppercase leading-none tracking-[-0.06em] sm:text-7xl">Zillow market tape</h1>
            </div>
            <div className="text-[9px] uppercase leading-relaxed tracking-[0.1em] text-[#77777c] sm:text-right">
              Refreshed {generatedAt.slice(0, 10)}<br />
              <a href={ZILLOW_RESEARCH_SOURCE} target="_blank" rel="noreferrer" className="text-[#d6ff3c] hover:underline">{ZILLOW_RESEARCH_ATTRIBUTION}</a>
            </div>
          </div>

          <div className="no-scrollbar flex overflow-x-auto border-b border-[#2a2a2c] bg-[#d6ff3c] text-[#070708]">
            {metroMarkets.map((market) => (
              <div key={market.regionId} className="min-w-64 border-r border-[#070708]/30 px-4 py-3">
                <p className="truncate text-[9px] font-semibold uppercase tracking-[0.12em]">{market.regionName}</p>
                <div className="mt-1 flex justify-between text-xs font-semibold">
                  <span>ZHVI {money(market.typicalValue)}</span>
                  <span>INV {count(market.forSaleInventory)}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="max-h-[360px] overflow-auto">
            <div className="sticky top-0 z-10 grid min-w-[760px] grid-cols-[1.2fr_.8fr_repeat(5,1fr)] border-b border-[#2a2a2c] bg-[#0d0d0f] px-4 py-2 text-[8px] uppercase tracking-[0.1em] text-[#77777c]">
              <span>Market / ZIP</span><span>Vintage</span><span>ZHVI</span><span>Inventory</span><span>New</span><span>Median list</span><span>Days pending</span>
            </div>
            <div className="min-w-[760px]">
              {zipMarkets.map((market) => {
                const active = activeZip === market.regionId
                const place = places.find((candidate) => candidate.zip === market.regionId)
                return (
                  <button
                    key={market.regionId}
                    type="button"
                    onClick={() => selectMarket(market.regionId)}
                    className={`grid w-full grid-cols-[1.2fr_.8fr_repeat(5,1fr)] border-b border-[#2a2a2c] px-4 py-3 text-left text-[10px] transition hover:bg-[#151517] ${active ? "bg-[#d6ff3c] text-[#070708]" : ""}`}
                  >
                    <span className="font-semibold">{place?.location ?? market.regionName} / {market.regionId}</span>
                    <span>{market.asOf}</span>
                    <span>{money(market.typicalValue)}</span>
                    <span>{count(market.forSaleInventory)}</span>
                    <span>{count(market.newListings)}</span>
                    <span>{money(market.medianListPrice)}</span>
                    <span>{count(market.daysToPending)}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#2a2a2c] bg-[#0d0d0f]">
        <div className="mx-auto grid max-w-[1800px] lg:grid-cols-[360px_1fr]">
          <div className="border-b border-[#2a2a2c] p-5 lg:border-b-0 lg:border-r lg:p-7">
            <p className="text-[9px] uppercase tracking-[0.14em] text-[#d6ff3c]">Daily transmission / {dailyDate}</p>
            <h2 className="mt-3 font-serif text-5xl font-extrabold uppercase leading-[.84] tracking-[-0.065em]">Daily<br />Haunt 07</h2>
            <Link href="/daily" className="mt-6 inline-flex items-center gap-2 border-b border-[#d6ff3c] pb-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#d6ff3c]">
              Play today’s set <ArrowRight className="size-3" />
            </Link>
          </div>
          <Link href="/daily" className="grid h-64 grid-cols-3" aria-label="Open today’s Daily Haunt">
            {dailyPlaces.map((place, index) => (
              <span key={place.id} className="relative overflow-hidden border-r border-[#2a2a2c] last:border-r-0">
                <Image src={place.coverUrl} alt={place.title} fill sizes="33vw" className="object-cover grayscale transition duration-500 hover:grayscale-0" />
                <span className="absolute inset-x-0 bottom-0 bg-[#070708]/90 p-3 text-[9px] uppercase tracking-[0.08em]">
                  0{index + 1} / {place.title}
                </span>
              </span>
            ))}
          </Link>
        </div>
      </section>

      <section id="feed" className="sticky top-[3.75rem] z-40 border-b border-[#2a2a2c] bg-[#070708]/95 backdrop-blur">
        <div className="mx-auto max-w-[1200px]">
          <div className="flex border-x border-[#2a2a2c]">
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#77777c]" />
              <Input
                id="place-search"
                name="place-search"
                aria-label="Search places"
                autoComplete="off"
                autoFocus={focusSearch}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="SEARCH TITLE / TOWN / ZIP"
                className="h-12 border-0 bg-transparent pl-11 pr-10 text-[10px] uppercase tracking-[0.08em]"
              />
              {query && <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2" aria-label="Clear search"><X className="size-4" /></button>}
            </div>
            <div className="border-l border-[#2a2a2c] px-4 py-4 text-[9px] uppercase tracking-[0.1em] text-[#77777c]">{filtered.length} pins</div>
          </div>
          <div className="no-scrollbar flex overflow-x-auto border-x border-t border-[#2a2a2c]">
            {PLACE_TAGS.map((tag) => (
              <button
                key={tag}
                onClick={() => setActiveTag(activeTag === tag ? null : tag)}
                className={`whitespace-nowrap border-r border-[#2a2a2c] px-3 py-2 text-[8px] font-semibold uppercase tracking-[0.1em] ${activeTag === tag ? "bg-[#d6ff3c] text-[#070708]" : "text-[#8f8f94] hover:text-[#f2f2f0]"}`}
              >
                {tag}
              </button>
            ))}
            {activeZip && <button onClick={() => setActiveZip(null)} className="border-r border-[#2a2a2c] bg-[#f2f2f0] px-3 py-2 text-[8px] font-semibold uppercase text-[#070708]">ZIP {activeZip} ×</button>}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-[1200px]">
        {filtered.length ? filtered.map((place, index) => (
          <PlaceCard
            key={place.id}
            place={place}
            market={place.zip ? marketByZip.get(place.zip) : undefined}
            authEnabled={authEnabled}
            index={index}
          />
        )) : (
          <div className="border-x border-b border-[#2a2a2c] px-5 py-24 text-center">
            <p className="font-serif text-3xl font-extrabold uppercase tracking-[-0.05em]">No signal.</p>
            <button onClick={() => { setQuery(""); setActiveTag(null); setActiveZip(null) }} className="mt-4 text-[10px] uppercase tracking-[0.1em] text-[#d6ff3c]">Clear filters</button>
          </div>
        )}
      </main>
    </>
  )
}
