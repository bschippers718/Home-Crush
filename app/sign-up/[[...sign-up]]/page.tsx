import Link from "next/link"
import { SignUp } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"

export default function SignUpPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) {
    return (
      <main className="grid min-h-[70vh] place-items-center px-4 text-center">
        <div>
          <h1 className="font-serif text-5xl">Home Crush is in demo mode.</h1>
          <p className="mt-3 text-[#67685f]">Add Clerk keys to enable accounts and publishing.</p>
          <Button asChild className="mt-6 rounded-full"><Link href="/">Keep exploring</Link></Button>
        </div>
      </main>
    )
  }
  return (
    <div className="flex min-h-[80vh] items-center justify-center">
      <SignUp />
    </div>
  )
}
