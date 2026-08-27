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

  return (
    <main>
      <section className="border-b border-black/10 px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
          <Avatar className="size-28 border-4 border-[#e2ddd2] shadow-sm sm:size-36">
            <AvatarImage src={profile.avatarUrl} alt={profile.displayName} />
            <AvatarFallback className="font-serif text-3xl">{profile.displayName.slice(0, 2)}</AvatarFallback>
          </Avatar>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.15em] text-[#77776d]">@{profile.username}</p>
          <h1 className="mt-2 font-serif text-5xl tracking-[-0.03em] sm:text-7xl">{profile.displayName}</h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#5f6057]">{profile.bio}</p>
          <div className="mt-6 flex items-center gap-6 text-sm">
            <span><strong>{profile.followers.toLocaleString()}</strong> followers</span>
            <span><strong>{profile.following.toLocaleString()}</strong> following</span>
          </div>
          <div className="mt-6"><FollowButton profileId={profile.id} authEnabled={authEnabled} /></div>
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-4 py-10 sm:px-6">
        <div className="mb-12">
          <div className="mb-5 flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#a65030]">Collections</p>
              <h2 className="mt-1 font-serif text-4xl">Covens</h2>
            </div>
          </div>
          {profileCovens.length ? (
            <div className="grid gap-5 md:grid-cols-2">
              {profileCovens.map((coven) => {
                const previews = coven.placeIds.slice(0, 3).flatMap((placeId) => allPlaces.find((place) => place.id === placeId) ?? [])
                return (
                  <Link key={coven.id} href={`/coven/${coven.id}`} className="group overflow-hidden rounded-2xl border border-black/10 bg-[#e9e4da]">
                    <div className="grid h-56 grid-cols-3 gap-1">
                      {previews.map((place) => (
                        <Image key={place.id} src={place.coverUrl} alt="" width={500} height={500} className="h-full w-full object-cover transition group-hover:scale-[1.02]" />
                      ))}
                    </div>
                    <div className="flex items-center justify-between p-5">
                      <div><h3 className="font-serif text-2xl">{coven.title}</h3><p className="text-xs text-[#77776d]">{coven.placeIds.length} places</p></div>
                      <ArrowUpRight className="size-5" />
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-black/20 p-8 text-sm text-[#77776d]">No public covens yet.</p>
          )}
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#a65030]">Shared by {profile.displayName.split(" ")[0]}</p>
          <h2 className="mb-6 mt-1 font-serif text-4xl">Finds</h2>
          <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
            {finds.map((place) => <PlaceCard key={place.id} place={place} authEnabled={authEnabled} />)}
          </div>
        </div>
      </section>
    </main>
  )
}
