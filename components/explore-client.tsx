"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Flame, Map, Search, X } from "lucide-react"
import { PlaceCard } from "@/components/place-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PLACE_TAGS, type Place, type PlaceTag } from "@/lib/types"

export function ExploreClient({
  places,
  dailyPlaces,
  dailyDate,
  authEnabled,
  focusSearch,
  initialTag,
}: {
  places: Place[]
  dailyPlaces: Place[]
  dailyDate: string
  authEnabled: boolean
  focusSearch?: boolean
  initialTag: PlaceTag | null
}) {
  const [query, setQuery] = useState("")
  const [activeTag, setActiveTag] = useState<PlaceTag | null>(initialTag)

  useEffect(() => {
    setActiveTag(initialTag)
  }, [initialTag])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return places.filter((place) => {
      const tagMatch = !activeTag || place.tags.includes(activeTag)
      const searchMatch =
        !needle ||
        [place.title, place.story, place.location, ...place.tags].join(" ").toLowerCase().includes(needle)
      return tagMatch && searchMatch
    })
  }, [activeTag, places, query])

  return (
    <>
      <section className="border-b border-black/10 px-4 pb-10 pt-12 sm:px-6 sm:pb-14 sm:pt-16">
        <div className="mx-auto max-w-[1600px]">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#a65030]">Houses that stay with you.</p>
          <div className="grid items-end gap-7 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,.65fr)]">
            <h1 className="max-w-5xl font-serif text-5xl leading-[0.94] tracking-[-0.045em] sm:text-7xl lg:text-[6.8rem]">
              Come in.<br /><span className="italic text-[#a65030]">Linger awhile.</span>
            </h1>
            <div className="max-w-md lg:justify-self-end">
              <p className="text-base leading-relaxed text-[#5f6057] sm:text-lg">
                A community collection of peculiar, thoughtful, and beautiful places—shared by the people who found them.
              </p>
              <Button asChild variant="link" className="mt-3 h-auto p-0 text-[#a65030]">
                <Link href="/map"><Map />Wander the map</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-black/10 bg-[#2c3029] px-4 py-8 text-[#f4f0e8] sm:px-6 sm:py-10">
        <div className="mx-auto grid max-w-[1600px] gap-7 lg:grid-cols-[minmax(260px,.6fr)_minmax(0,1.4fr)] lg:items-center">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#e29a7e]">
              <Flame className="size-4 fill-current" />Today · {dailyDate}
            </p>
            <h2 className="mt-3 font-serif text-5xl leading-[0.9] tracking-[-0.035em] sm:text-6xl">Your Daily<br /><span className="italic">Haunt.</span></h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#c9c8be]">Seven houses. One visit a day. Tomorrow, every door changes.</p>
            <Link href="/daily" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#f4f0e8] px-5 py-2.5 text-sm font-semibold text-[#2c3029] transition hover:bg-white">
              Enter today’s seven <ArrowRight className="size-4" />
            </Link>
          </div>
          <Link href="/daily" className="grid h-64 grid-cols-[1.1fr_.8fr_.8fr] gap-2 sm:h-80" aria-label="Open today’s Daily Haunt">
            {dailyPlaces.map((place, index) => (
              <span key={place.id} className="relative overflow-hidden rounded-xl">
                <Image
                  src={place.coverUrl}
                  alt={place.title}
                  fill
                  sizes="(max-width: 1024px) 33vw, 22vw"
                  className="object-cover transition duration-700 hover:scale-[1.03]"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-12 text-xs font-medium leading-tight">
                  {String(index + 1).padStart(2, "0")} · {place.title}
                </span>
              </span>
            ))}
          </Link>
        </div>
      </section>

      <section className="sticky top-16 z-40 border-b border-black/10 bg-[#f4f0e8]/95 px-4 py-4 backdrop-blur-xl sm:px-6">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-3">
          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1 md:max-w-xl">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#77776d]" />
              <Input
                id="place-search"
                name="place-search"
                aria-label="Search places"
                autoComplete="off"
                autoFocus={focusSearch}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search cabins, water towers, Maine…"
                className="h-11 rounded-full border-black/15 bg-white/60 pl-10 pr-10"
              />
              {query && (
                <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2" aria-label="Clear search">
                  <X className="size-4" />
                </button>
              )}
            </div>
            <p className="ml-auto hidden self-center text-xs font-medium uppercase tracking-[0.13em] text-[#77776d] md:block">
              {filtered.length} places
            </p>
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {PLACE_TAGS.map((tag) => (
              <button
                key={tag}
                onClick={() => setActiveTag(activeTag === tag ? null : tag)}
                className={`whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-medium transition ${
                  activeTag === tag
                    ? "border-[#272b24] bg-[#272b24] text-white"
                    : "border-black/15 bg-transparent hover:bg-white/60"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6">
        {filtered.length ? (
          <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 xl:columns-4">
            {filtered.map((place) => (
              <PlaceCard key={place.id} place={place} authEnabled={authEnabled} />
            ))}
          </div>
        ) : (
          <div className="grid min-h-80 place-items-center rounded-3xl border border-dashed border-black/20">
            <div className="text-center">
              <p className="font-serif text-3xl">No place quite like that—yet.</p>
              <Button variant="link" onClick={() => { setQuery(""); setActiveTag(null) }}>Clear the trail</Button>
            </div>
          </div>
        )}
      </main>
    </>
  )
}
