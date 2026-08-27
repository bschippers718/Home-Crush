export const PLACE_TAGS = [
  "Tiny",
  "Historic",
  "Waterfront",
  "Off-grid",
  "Architect-forward",
  "Adaptive reuse",
  "Remote / acreage",
  "Truly weird",
] as const

export type PlaceTag = (typeof PLACE_TAGS)[number]

export type Profile = {
  id: string
  clerkId?: string
  username: string
  displayName: string
  bio: string
  avatarUrl: string
  followers: number
  following: number
}

export type Place = {
  id: string
  authorId: string
  author: Profile
  title: string
  story: string
  location: string
  address?: string
  outboundZillowUrl?: string
  zip?: string
  lat?: number
  lng?: number
  tags: PlaceTag[]
  yearBuilt?: number
  sqft?: number
  lotSize?: string
  source: "seed" | "community"
  coverUrl: string
  photos: string[]
  savedCount: number
  publishedAt: string
}

export type Coven = {
  id: string
  ownerId: string
  title: string
  description: string
  placeIds: string[]
}
