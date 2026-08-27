import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { DailyStreak } from "@/components/daily-streak"
import { SaveButton } from "@/components/save-button"
import { getDailyHauntDate, getDailyHauntSet } from "@/lib/daily-haunt"
import { listPlaces } from "@/lib/data"

export const metadata: Metadata = {
  title: "Daily Haunt",
  description: "Seven houses, once a day. Houses that stay with you.",
}

export default async function DailyHauntPage() {
  const allPlaces = await listPlaces()
  const date = getDailyHauntDate()
  const dailyPlaces = await getDailyHauntSet(allPlaces, date)
  const authEnabled =
    Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
    Boolean(process.env.CLERK_SECRET_KEY)

  return (
    <main>
      <header className="border-b border-black/10 px-4 py-12 sm:px-6 sm:py-20">
        <div className="mx-auto grid max-w-[1400px] gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a65030]">{date} · New York time</p>
            <h1 className="mt-4 font-serif text-7xl leading-[0.85] tracking-[-0.05em] sm:text-9xl">Daily<br /><span className="italic">Haunt.</span></h1>
            <p className="mt-7 max-w-lg text-lg leading-relaxed text-[#606158]">Seven places. No algorithmic spiral. Come back tomorrow and the doors change.</p>
          </div>
          <DailyStreak authEnabled={authEnabled} />
        </div>
      </header>

      <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-14">
        <ol className="space-y-14 sm:space-y-24">
          {dailyPlaces.map((place, index) => (
            <li key={place.id} className="group grid gap-5 lg:grid-cols-[80px_minmax(0,1fr)_minmax(260px,.45fr)] lg:items-end">
              <span className="font-serif text-6xl text-[#a8a69b]">{String(index + 1).padStart(2, "0")}</span>
              <Link href={`/place/${place.id}`} className="relative block overflow-hidden rounded-[1.4rem] bg-[#ded8ca]">
                <Image src={place.coverUrl} alt={place.title} width={1400} height={900} priority={index === 0} className="aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-[1.015]" />
                <span className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-[#f4f0e8]/90 opacity-0 transition group-hover:opacity-100"><ArrowUpRight /></span>
              </Link>
              <div className="pb-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#a65030]">{place.tags.join(" · ")}</p>
                <Link href={`/place/${place.id}`}><h2 className="mt-2 font-serif text-4xl leading-[0.95] tracking-[-0.025em]">{place.title}</h2></Link>
                <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-[#64655c]">{place.story}</p>
                <div className="mt-5"><SaveButton placeId={place.id} authEnabled={authEnabled} /></div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </main>
  )
}
