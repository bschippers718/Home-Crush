export type ListingOverlay = {
  provider: "rentcast" | "bridge"
  status: string
  price: number
  agent?: string
  checkedAt: string
}

export interface ListingProvider {
  readonly id: ListingOverlay["provider"]
  readonly configured: boolean
  findByAddress(address: string): Promise<ListingOverlay | null>
}

type RentCastListing = {
  status?: string
  price?: number
  listingAgent?: { name?: string }
}

export const rentCastProvider: ListingProvider = {
  id: "rentcast",
  configured: Boolean(process.env.RENTCAST_API_KEY),
  async findByAddress(address) {
    const apiKey = process.env.RENTCAST_API_KEY
    if (!apiKey) return null

    const url = new URL("https://api.rentcast.io/v1/listings/sale")
    url.searchParams.set("address", address)
    url.searchParams.set("status", "Active")
    url.searchParams.set("limit", "1")

    try {
      const response = await fetch(url, {
        headers: { "X-Api-Key": apiKey },
        next: { revalidate: 86_400 },
      })
      if (!response.ok) return null

      const [listing] = (await response.json()) as RentCastListing[]
      if (!listing?.price || listing.status !== "Active") return null
      return {
        provider: "rentcast",
        status: "Currently listed",
        price: listing.price,
        agent: listing.listingAgent?.name,
        checkedAt: new Date().toISOString(),
      }
    } catch {
      return null
    }
  },
}

// Bridge access is MLS/partner-gated. This provider remains deliberately inert
// until an approved Bridge Server Token and data agreement are in place.
export const bridgeProvider: ListingProvider = {
  id: "bridge",
  configured: Boolean(process.env.BRIDGE_SERVER_TOKEN),
  async findByAddress() {
    return null
  },
}

export async function getListingOverlay(address?: string) {
  if (!address) return null
  return rentCastProvider.findByAddress(address)
}

export function getZillowOutboundUrl(address?: string) {
  if (!address) return null
  return `https://www.zillow.com/homes/${encodeURIComponent(address)}_rb/`
}
