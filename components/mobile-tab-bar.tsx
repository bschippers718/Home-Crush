"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Compass, Flame, Map, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

const tabs = [
  { href: "/", label: "Explore", icon: Compass },
  { href: "/daily", label: "Daily", icon: Flame },
  { href: "/map", label: "Map", icon: Map },
  { href: "/post", label: "Post", icon: Plus },
] as const

export function MobileTabBar() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-black/10 bg-[#f4f0e8]/95 px-2 pb-[max(.45rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-xl md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4">
        {tabs.map((tab) => {
          const active = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href)
          const Icon = tab.icon
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium transition",
                active ? "bg-[#e4ddd1] text-[#9b492d]" : "text-[#66675e] active:bg-[#e9e3d8]",
              )}
            >
              <Icon className={cn("size-5", active && tab.href === "/daily" && "fill-current")} />
              {tab.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
