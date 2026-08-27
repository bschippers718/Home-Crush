import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { DailyStreak } from "@/components/daily-streak"
import { SaveButton } from "@/components/save-button"
import { getDailyHauntDate, getDailyHauntSet } from "@/lib/daily-haunt"
import { listPlaces } from "@/lib/data"

export const metadata: Metadata = {
  title: "Daily Haunt 07",
  description: "Seven houses. One set per day.",
}

export default async function DailyHauntPage() {
  const allPlaces = await listPlaces()
  const date = getDailyHauntDate()
  const dailyPlaces = await getDailyHauntSet(allPlaces, date)
  const authEnabled =
    Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
    Boolean(process.env.CLERK_SECRET_KEY)

  return (
    <main className="mx-auto max-w-[1400px] border-x border-[#2a2a2c]">
      <header className="grid border-b border-[#2a2a2c] sm:grid-cols-[1fr_auto] sm:items-end">
        <div className="p-5 sm:p-8">
          <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#d6ff3c]">{date} / America-New_York</p>
          <h1 className="mt-3 font-serif text-6xl font-extrabold uppercase leading-[.8] tracking-[-0.07em] sm:text-9xl">Daily<br />Haunt 07</h1>
        </div>
        <div className="border-t border-[#2a2a2c] p-5 sm:border-l sm:border-t-0 sm:p-8">
          <p className="max-w-xs text-[10px] uppercase leading-relaxed tracking-[0.08em] text-[#8f8f94]">Seven pins locked at first read. New set at midnight ET.</p>
          <div className="mt-4"><DailyStreak authEnabled={authEnabled} /></div>
        </div>
      </header>

      <ol>
        {dailyPlaces.map((place, index) => (
          <li key={place.id} className="group grid border-b border-[#2a2a2c] md:grid-cols-[110px_320px_1fr_auto] md:items-stretch">
            <div className="flex items-center justify-between border-b border-[#2a2a2c] px-4 py-3 md:block md:border-b-0 md:border-r md:px-5 md:py-6">
              <span className="font-serif text-5xl font-extrabold tracking-[-0.08em] text-[#d6ff3c]">0{index + 1}</span>
              <span className="text-[8px] uppercase tracking-[0.1em] text-[#68686c] md:mt-5 md:block">Set position</span>
            </div>
            <Link href={`/place/${place.id}`} className="relative block min-h-52 border-b border-[#2a2a2c] md:border-b-0 md:border-r">
              <Image src={place.coverUrl} alt={place.title} fill sizes="320px" priority={index === 0} className="object-cover grayscale transition duration-500 group-hover:grayscale-0" />
            </Link>
            <div className="p-5 md:p-7">
              <p className="text-[8px] font-semibold uppercase tracking-[0.12em] text-[#d6ff3c]">{place.source === "seed" ? "Editorial pin" : "Community pin"} / ZIP {place.zip ?? "—"} / {place.yearBuilt ?? "—"}</p>
              <Link href={`/place/${place.id}`}>
                <h2 className="mt-3 max-w-3xl font-serif text-3xl font-extrabold uppercase leading-[.9] tracking-[-0.055em] sm:text-5xl">{place.title}</h2>
              </Link>
              <p className="mt-4 max-w-2xl text-xs leading-relaxed text-[#929297]">{place.story}</p>
            </div>
            <div className="flex items-center gap-3 border-t border-[#2a2a2c] p-4 md:flex-col md:justify-center md:border-l md:border-t-0">
              <SaveButton placeId={place.id} authEnabled={authEnabled} compact />
              <Link href={`/place/${place.id}`} className="grid size-9 place-items-center border border-[#2a2a2c] text-[#d6ff3c]"><ArrowUpRight className="size-4" /></Link>
            </div>
          </li>
        ))}
      </ol>
    </main>
  )
}
