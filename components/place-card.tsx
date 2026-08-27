import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { CompactHauntReaction } from "@/components/reactions"
import { SaveButton } from "@/components/save-button"
import { getAuthor } from "@/lib/seed"
import type { Place } from "@/lib/types"

export function PlaceCard({ place, authEnabled }: { place: Place; authEnabled: boolean }) {
  const author = getAuthor(place.authorId)

  return (
    <article className="group mb-7 break-inside-avoid">
      <div className="relative overflow-hidden rounded-[1.15rem] bg-[#ded8ca]">
        <Link href={`/place/${place.id}`} className="block">
          <Image
            src={place.coverUrl}
            alt={place.title}
            width={1000}
            height={900}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="h-auto w-full transition duration-500 group-hover:scale-[1.02]"
          />
          <span className="absolute right-3 top-3 grid size-9 translate-y-1 place-items-center rounded-full bg-[#f4f0e8]/90 opacity-0 shadow-sm transition group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowUpRight className="size-4" />
          </span>
        </Link>
        <div className="absolute bottom-3 right-3">
          <SaveButton placeId={place.id} authEnabled={authEnabled} compact />
        </div>
      </div>
      <div className="px-1 pt-3">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {place.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="rounded-full bg-[#e3ded3] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#58594f]">
              {tag}
            </span>
          ))}
        </div>
        <Link href={`/place/${place.id}`}>
          <h2 className="font-serif text-[1.35rem] leading-tight tracking-tight group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
            {place.title}
          </h2>
        </Link>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#6c6c61]">{place.story}</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <Link href={`/profile/${author.username}`} className="text-xs font-medium text-[#57584f] hover:text-foreground">
            {author.displayName} · {place.location}
          </Link>
          <CompactHauntReaction placeId={place.id} authEnabled={authEnabled} />
        </div>
      </div>
    </article>
  )
}
