import type { Metadata } from "next"
import { PostForm } from "@/components/post-form"

export const metadata: Metadata = {
  title: "Pin a house",
  description: "Pin a Zillow URL with your own photos and the reason it stuck.",
}

export default function PostPage() {
  const authEnabled =
    Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
    Boolean(process.env.CLERK_SECRET_KEY)

  return (
    <main className="mx-auto max-w-[1200px] border-x border-[#2a2a2c]">
      <header className="grid border-b border-[#2a2a2c] lg:grid-cols-[.75fr_1.25fr]">
        <div className="border-b border-[#2a2a2c] p-5 lg:border-b-0 lg:border-r lg:p-8">
          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#d6ff3c]">New outbound pin</p>
          <h1 className="mt-4 font-serif text-6xl font-extrabold uppercase leading-[.8] tracking-[-0.07em] sm:text-8xl">Pin a<br />house.</h1>
        </div>
        <div className="flex items-end p-5 lg:p-8">
          <p className="max-w-xl text-[10px] uppercase leading-loose tracking-[0.08em] text-[#8f8f94]">
            Start with a Zillow URL. Add photographs you own. Say why the house stuck. Haunt stores the outbound link and never fetches listing HTML or listing photos.
          </p>
        </div>
      </header>
      <section className="p-4 sm:p-8">
        <PostForm authEnabled={authEnabled} />
      </section>
    </main>
  )
}
