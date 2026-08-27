"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { MapPin, Navigation } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Place } from "@/lib/types"

function position(place: Place) {
  const x = place.lng ? ((place.lng + 125) / 59) * 100 : 50
  const y = place.lat ? ((50 - place.lat) / 25) * 100 : 50
  return { left: `${Math.min(96, Math.max(4, x))}%`, top: `${Math.min(94, Math.max(6, y))}%` }
}

export function MapView({ places, initialPlaceId }: { places: Place[]; initialPlaceId?: string }) {
  const mapped = places.filter((place) => place.lat && place.lng)
  const [selected, setSelected] = useState<Place | undefined>(
    mapped.find((place) => place.id === initialPlaceId) ?? mapped[0],
  )

  if (!selected) {
    return (
      <main className="grid min-h-[calc(100vh-8rem)] place-items-center px-4 text-center">
        <div className="max-w-md border border-[#2a2a2c] p-10">
          <MapPin className="mx-auto size-8 text-[#d6ff3c]" />
          <h1 className="mt-4 font-serif text-4xl font-extrabold uppercase tracking-[-0.05em]">No pins.</h1>
          <p className="mt-3 text-[10px] uppercase leading-relaxed text-[#8f8f94]">Geocoded community pins appear here.</p>
          <Button asChild className="mt-6"><Link href="/post">Pin a house</Link></Button>
        </div>
      </main>
    )
  }

  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-[380px_1fr]">
      <aside className="order-2 max-h-[50vh] overflow-y-auto border-r border-[#2a2a2c] bg-[#0d0d0f] lg:order-1 lg:max-h-[calc(100vh-4rem)]">
        <div className="sticky top-0 z-10 border-b border-[#2a2a2c] bg-[#070708]/95 p-5 backdrop-blur">
          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#d6ff3c]">Coordinate index</p>
          <h1 className="mt-2 font-serif text-4xl font-extrabold uppercase tracking-[-0.055em]">Map / {mapped.length}</h1>
          <p className="mt-2 text-[8px] uppercase tracking-[0.08em] text-[#6f6f74]">Approximate pins / geocoding © OpenStreetMap contributors</p>
        </div>
        <div className="divide-y divide-black/10">
          {mapped.map((place) => (
            <button key={place.id} onClick={() => setSelected(place)} className={`flex w-full gap-3 border-b border-[#2a2a2c] p-3 text-left transition hover:bg-[#161618] ${selected.id === place.id ? "bg-[#d6ff3c] text-[#070708]" : ""}`}>
              <Image src={place.coverUrl} alt="" width={120} height={100} className="h-16 w-20 shrink-0 object-cover grayscale" />
              <span>
                <span className="line-clamp-2 font-serif text-sm font-bold uppercase leading-tight">{place.title}</span>
                <span className="mt-2 flex items-center gap-1 text-[8px] uppercase opacity-60"><MapPin className="size-3" />{place.location}</span>
              </span>
            </button>
          ))}
        </div>
      </aside>

      <section className="map-grid relative order-1 min-h-[60vh] overflow-hidden bg-[#070708] lg:order-2">
        <div className="absolute inset-0 opacity-60" style={{ background: "radial-gradient(circle at 50% 50%, transparent, rgba(62,70,54,.18))" }} />
        {mapped.map((place) => (
          <button
            key={place.id}
            style={position(place)}
            onClick={() => setSelected(place)}
            className={`absolute z-10 -translate-x-1/2 -translate-y-1/2 border border-[#d6ff3c] transition hover:z-20 hover:scale-125 ${selected.id === place.id ? "size-6 bg-[#d6ff3c]" : "size-3 bg-[#070708]"}`}
            aria-label={`Show ${place.title}`}
          />
        ))}

        <div className="absolute bottom-5 left-1/2 z-30 w-[min(92%,420px)] -translate-x-1/2 overflow-hidden border border-[#d6ff3c] bg-[#070708]">
          <Image src={selected.coverUrl} alt={selected.title} width={700} height={360} className="h-40 w-full object-cover" />
          <div className="p-4">
            <p className="text-[8px] font-semibold uppercase tracking-[0.12em] text-[#d6ff3c]">{selected.tags[0]} / {selected.location}</p>
            <h2 className="mt-2 font-serif text-2xl font-extrabold uppercase leading-[.9] tracking-[-0.05em]">{selected.title}</h2>
            <Button asChild size="sm" className="mt-3"><Link href={`/place/${selected.id}`}><Navigation />Open pin</Link></Button>
          </div>
        </div>
      </section>
    </div>
  )
}
