import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { auth } from "@clerk/nextjs/server"
import { ArrowUpRight } from "lucide-react"
import { FollowButton } from "@/components/follow-button"
import { PlaceCard } from "@/components/place-card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { findProfile, listCovens, listPlaces } from "@/lib/data"
import { getCommittedMarkets } from "@/lib/data/zillow-research"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>
}): Promise<Metadata> {
  const { username } = await params
  const profile = await findProfile(username)
  return { title: profile?.displayName ?? "Profile", description: profile?.bio }
}

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  const [profile, allPlaces] = await Promise.all([findProfile(username), listPlaces()])
  if (!profile) notFound()

  const finds = allPlaces.filter((place) => place.authorId === profile.id)
  const authEnabled =
    Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
    Boolean(process.env.CLERK_SECRET_KEY)
  const currentUserId = authEnabled ? (await auth()).userId : null
  const profileCovens = await listCovens(profile.id, currentUserId === profile.id)
  const marketByZip = new Map(
    getCommittedMarkets()
      .filter((market) => market.geography === "zip")
      .map((market) => [market.regionId, market]),
  )

  return (
    <main className="mx-auto max-w-[1200px] border-x border-[#2a2a2c]">
      <section className="grid border-b border-[#2a2a2c] sm:grid-cols-[220px_1fr_auto]">
        <div className="border-b border-[#2a2a2c] p-5 sm:border-b-0 sm:border-r">
          <Avatar className="size-28 border border-[#2a2a2c]">
            <AvatarImage src={profile.avatarUrl} alt={profile.displayName} />
            <AvatarFallback className="bg-[#161618] font-serif text-2xl">{profile.displayName.slice(0, 2)}</AvatarFallback>
          </Avatar>
        </div>
        <div className="p-5 sm:p-7">
          <p className="text-[9px] uppercase tracking-[0.12em] text-[#d6ff3c]">@{profile.username} / contributor</p>
          <h1 className="mt-3 font-serif text-5xl font-extrabold uppercase leading-[.85] tracking-[-0.065em] sm:text-7xl">{profile.displayName}</h1>
          <p className="mt-5 max-w-xl text-[10px] uppercase leading-relaxed tracking-[0.06em] text-[#8f8f94]">{profile.bio}</p>
          <p className="mt-5 text-[9px] uppercase tracking-[0.1em] text-[#6f6f74]">{profile.followers.toLocaleString()} followers / {profile.following.toLocaleString()} following</p>
        </div>
        <div className="border-t border-[#2a2a2c] p-5 sm:border-l sm:border-t-0"><FollowButton profileId={profile.id} authEnabled={authEnabled} /></div>
      </section>

      <section>
        <div className="border-b border-[#2a2a2c]">
          <div className="border-b border-[#2a2a2c] px-5 py-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#d6ff3c]">Covens / {profileCovens.length}</div>
          {profileCovens.length ? (
            <div className="grid md:grid-cols-2">
              {profileCovens.map((coven) => {
                const previews = coven.placeIds.slice(0, 3).flatMap((placeId) => allPlaces.find((place) => place.id === placeId) ?? [])
                return (
                  <Link key={coven.id} href={`/coven/${coven.id}`} className="group border-b border-r border-[#2a2a2c] bg-[#0d0d0f]">
                    <div className="grid h-48 grid-cols-3">
                      {previews.map((place) => (
                        <Image key={place.id} src={place.coverUrl} alt="" width={500} height={500} className="h-full w-full border-r border-[#2a2a2c] object-cover grayscale transition group-hover:grayscale-0" />
                      ))}
                    </div>
                    <div className="flex items-center justify-between p-5">
                      <div><h3 className="font-serif text-xl font-bold uppercase tracking-[-0.04em]">{coven.title}</h3><p className="text-[8px] uppercase text-[#6f6f74]">{coven.placeIds.length} pins</p></div>
                      <ArrowUpRight className="size-4 text-[#d6ff3c]" />
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <p className="p-8 text-[9px] uppercase text-[#6f6f74]">No visible covens.</p>
          )}
        </div>

        <div>
          <div className="border-b border-[#2a2a2c] px-5 py-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#d6ff3c]">Pins / {finds.length}</div>
          {finds.map((place, index) => <PlaceCard key={place.id} place={place} market={place.zip ? marketByZip.get(place.zip) : undefined} authEnabled={authEnabled} index={index} />)}
        </div>
      </section>
    </main>
  )
}
