export type ListingSnapshot = {
  status: string
  price: number
  agent?: string
  checkedAt: string
}

type RentCastListing = {
  status?: string
  price?: number
  listingAgent?: { name?: string }
}

export async function getListingSnapshot(address?: string): Promise<ListingSnapshot | null> {
  const apiKey = process.env.RENTCAST_API_KEY
  if (!apiKey || !address) return null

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
      status: "Currently listed",
      price: listing.price,
      agent: listing.listingAgent?.name,
      checkedAt: new Date().toISOString(),
    }
  } catch {
    return null
  }
}
