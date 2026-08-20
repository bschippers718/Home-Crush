import type { Metadata } from "next"
import { MapView } from "@/components/map-view"
import { listPlaces } from "@/lib/data"

export const metadata: Metadata = {
  title: "Map",
  description: "Wander an approximate map of places gathered on Haunt.",
}

export default async function MapPage() {
  const places = await listPlaces()
  return <MapView places={places} />
}
