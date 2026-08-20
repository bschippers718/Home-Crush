import type { Metadata } from "next"
import { PostForm } from "@/components/post-form"

export const metadata: Metadata = {
  title: "Post a find",
  description: "Share a unique home and the story that made you stop.",
}

export default function PostPage() {
  const authEnabled =
    Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
    Boolean(process.env.CLERK_SECRET_KEY)

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16">
      <div className="grid gap-12 lg:grid-cols-[.65fr_1.35fr]">
        <header>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#a65030]">Add to the field guide</p>
          <h1 className="mt-4 font-serif text-6xl leading-[0.92] tracking-[-0.04em]">Post a find.</h1>
          <p className="mt-6 max-w-sm leading-relaxed text-[#606158]">
            Share your own photographs and a short, original story. It does not need to be for sale. It only needs to be worth noticing.
          </p>
          <div className="mt-8 border-l-2 border-[#a65030] pl-4 text-sm leading-relaxed text-[#6f7067]">
            Please share only photos you made or have permission to use. Exact addresses are always optional.
          </div>
        </header>
        <section className="rounded-[1.5rem] border border-black/10 bg-[#ebe7de] p-5 sm:p-8">
          <PostForm authEnabled={authEnabled} />
        </section>
      </div>
    </main>
  )
}
