import { Heart, Home, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LocationSearch } from "./location-search"

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Heart className="h-8 w-8 text-red-500 fill-red-500" />
          <h1 className="text-xl font-bold text-balance">House Crushes</h1>
        </div>

        <div className="flex-1 max-w-md mx-8">
          <LocationSearch />
        </div>

        <nav className="flex items-center gap-1">
          <Button variant="ghost" size="icon">
            <Home className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <User className="h-5 w-5" />
          </Button>
        </nav>
      </div>
    </header>
  )
}
