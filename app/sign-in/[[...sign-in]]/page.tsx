import Link from "next/link"
import { SignIn } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"

export default function SignInPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) {
    return (
      <main className="grid min-h-[70vh] place-items-center px-4 text-center">
        <div>
          <h1 className="font-serif text-5xl font-extrabold uppercase tracking-[-0.06em]">Local data mode.</h1>
          <p className="mt-3 text-[10px] uppercase tracking-[0.08em] text-[#8f8f94]">Add Clerk keys to enable accounts and publishing.</p>
          <Button asChild className="mt-6"><Link href="/">Market feed</Link></Button>
        </div>
      </main>
    )
  }
  return (
    <div className="flex min-h-[80vh] items-center justify-center">
      <SignIn />
    </div>
  )
}
