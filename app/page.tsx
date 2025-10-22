import { Header } from "@/components/header"
import { Feed } from "@/components/feed"
import { CreatePostButton } from "@/components/create-post-button"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-6">
        <div className="mb-6">
          <CreatePostButton />
        </div>
        <Feed />
      </main>
    </div>
  )
}
