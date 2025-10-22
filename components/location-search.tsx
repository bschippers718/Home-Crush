"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Search, MapPin } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const popularLocations = [
  { name: "New York, NY", zipcode: "10001" },
  { name: "Los Angeles, CA", zipcode: "90210" },
  { name: "Chicago, IL", zipcode: "60601" },
  { name: "Austin, TX", zipcode: "78701" },
  { name: "Miami, FL", zipcode: "33101" },
  { name: "Seattle, WA", zipcode: "98101" },
  { name: "Denver, CO", zipcode: "80201" },
  { name: "Portland, OR", zipcode: "97201" },
  { name: "Nashville, TN", zipcode: "37201" },
  { name: "San Francisco, CA", zipcode: "94102" },
  { name: "Boston, MA", zipcode: "02101" },
  { name: "Atlanta, GA", zipcode: "30301" },
]

export function LocationSearch() {
  const [query, setQuery] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const [filteredLocations, setFilteredLocations] = useState(popularLocations)
  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (query.trim() === "") {
      setFilteredLocations(popularLocations)
    } else {
      const filtered = popularLocations.filter(
        (location) => location.name.toLowerCase().includes(query.toLowerCase()) || location.zipcode.includes(query),
      )
      setFilteredLocations(filtered)
    }
  }, [query])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !inputRef.current?.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleLocationSelect = (location: { name: string; zipcode: string }) => {
    setQuery(location.name)
    setIsOpen(false)
    // Here you would typically trigger a search or navigation
    console.log("[v0] Selected location:", location)
  }

  const handleSearch = () => {
    if (query.trim()) {
      console.log("[v0] Searching for:", query)
      // Here you would implement the actual search functionality
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch()
    }
  }

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          ref={inputRef}
          type="text"
          placeholder="Search by zipcode or city..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          className="pl-10 pr-12 h-10 bg-muted/50 border-muted-foreground/20 focus:bg-background focus:border-primary/50 transition-colors"
        />
        <Button
          size="sm"
          onClick={handleSearch}
          className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 px-3 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600"
        >
          Go
        </Button>
      </div>

      {isOpen && (
        <div
          ref={dropdownRef}
          className="absolute top-full left-0 right-0 mt-1 bg-background border border-border rounded-md shadow-lg z-50 max-h-80 overflow-y-auto"
        >
          <div className="p-2">
            <div className="text-xs font-medium text-muted-foreground mb-2 px-2">
              {query ? "Matching locations" : "Popular locations"}
            </div>
            {filteredLocations.length > 0 ? (
              filteredLocations.map((location, index) => (
                <button
                  key={index}
                  onClick={() => handleLocationSelect(location)}
                  className="w-full text-left px-3 py-2 rounded-sm hover:bg-muted/50 transition-colors flex items-center gap-2"
                >
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="font-medium">{location.name}</div>
                    <div className="text-xs text-muted-foreground">{location.zipcode}</div>
                  </div>
                </button>
              ))
            ) : (
              <div className="px-3 py-2 text-sm text-muted-foreground">No locations found for "{query}"</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
