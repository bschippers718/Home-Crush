import type { Metadata } from "next"
import { MapView } from "@/components/map-view"
import { listPlaces } from "@/lib/data"

export const metadata: Metadata = {
  title: "Map",
  description: "Wander an approximate map of places gathered on Haunt.",
}

export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<{ place?: string }>
}) {
  const [places, query] = await Promise.all([listPlaces(), searchParams])
  return <MapView places={places} initialPlaceId={query.place} />
}
