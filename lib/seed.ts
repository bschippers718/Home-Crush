import type { Coven, Place, PlaceTag, Profile } from "@/lib/types"

const photoIds = [
  "photo-1600566753190-17f0baa2a6c3",
  "photo-1600607687939-ce8a6c25118c",
  "photo-1600585154340-be6161a56a0c",
  "photo-1600047509807-ba8f99d2cdde",
  "photo-1600607688969-a5bfcd646154",
  "photo-1510798831971-661eb04b3739",
  "photo-1449158743715-0a90ebb6d2d8",
  "photo-1499793983690-e29da59ef1c2",
  "photo-1511818966892-d7d671e672a2",
  "photo-1505693416388-ac5ce068fe85",
  "photo-1600607687920-4e2a09cf159d",
  "photo-1600566753086-00f18fb6b3ea",
  "photo-1600566753051-f0b89df2dd90",
  "photo-1600607688960-e095ff83135c",
  "photo-1600210492486-724fe5c67fb0",
  "photo-1600585154526-990dced4db0d",
  "photo-1600047508788-786f3865b4b9",
  "photo-1600566752355-35792bedcfea",
  "photo-1505843513577-22bb7d21e455",
  "photo-1523217582562-09d0def993a6",
  "photo-1518780664697-55e3ad937233",
  "photo-1449844908441-8829872d2607",
  "photo-1600607688066-890987f18a86",
  "photo-1600566752734-2a0cd6a29a30",
]

const image = (id: string, width = 1200, height = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&h=${height}&q=82`

export const profiles: Profile[] = [
  {
    id: "mara",
    username: "mara.wanders",
    displayName: "Mara Bell",
    bio: "Old houses, patient renovations, and roads that turn to gravel.",
    avatarUrl: "https://i.pravatar.cc/240?img=47",
    followers: 12840,
    following: 318,
  },
  {
    id: "sol",
    username: "sol.builds",
    displayName: "Sol Rivera",
    bio: "Designer documenting small spaces with oversized ideas.",
    avatarUrl: "https://i.pravatar.cc/240?img=12",
    followers: 8620,
    following: 190,
  },
  {
    id: "ellis",
    username: "ellis.outthere",
    displayName: "Ellis North",
    bio: "Field notes from cabins, islands, and homes at the edge.",
    avatarUrl: "https://i.pravatar.cc/240?img=33",
    followers: 21300,
    following: 411,
  },
  {
    id: "jo",
    username: "jo.after",
    displayName: "Jo Adebayo",
    bio: "Architecture writer. Especially fond of second lives.",
    avatarUrl: "https://i.pravatar.cc/240?img=5",
    followers: 7340,
    following: 525,
  },
  {
    id: "ana",
    username: "ana.materials",
    displayName: "Ana Kim",
    bio: "Concrete, timber, stone, and the stories they keep.",
    avatarUrl: "https://i.pravatar.cc/240?img=25",
    followers: 15900,
    following: 248,
  },
  {
    id: "theo",
    username: "theo.oddcorners",
    displayName: "Theo Grant",
    bio: "Collecting homes that make absolutely no sense—in a good way.",
    avatarUrl: "https://i.pravatar.cc/240?img=68",
    followers: 9910,
    following: 602,
  },
]

const concepts: Array<{
  title: string
  story: string
  tags: PlaceTag[]
  year: number
}> = [
  { title: "A-frame above the fog", story: "The first thing you hear is wind moving through cedar. Inside, one long window turns the weather into the only artwork the room needs.", tags: ["Remote / acreage", "Architect-forward"], year: 1968 },
  { title: "The one-room red house", story: "A former fishing shed became a tiny home one careful cutout at a time. Its kitchen table still carries the old bait-shop tally marks.", tags: ["Tiny", "Waterfront"], year: 1932 },
  { title: "Schoolhouse with a second bell", story: "The chalkboards stayed. The cloakroom became a pantry, and every September the maples make the whole place feel ready for another first day.", tags: ["Historic", "Adaptive reuse"], year: 1891 },
  { title: "House tucked into a hill", story: "From the road it is only a ribbon of glass. The rooms disappear under meadow grass, cool in summer and almost silent in winter.", tags: ["Off-grid", "Truly weird"], year: 2016 },
  { title: "Desert courtyard experiment", story: "Four compact rooms orbit a shaded square. Every door opens outside, making the house feel less like an object and more like a small settlement.", tags: ["Architect-forward", "Off-grid"], year: 2020 },
  { title: "A water tower for sleeping", story: "The spiral stair is unforgiving, but the bedroom sees three counties. A handwritten tide chart hangs where the pump controls once lived.", tags: ["Adaptive reuse", "Truly weird"], year: 1914 },
  { title: "Blue cabin at the inlet", story: "At high tide the porch seems to float. The owners painted the floor the exact gray-green of the water just before a storm.", tags: ["Waterfront", "Tiny"], year: 1957 },
  { title: "Prairie house, nearly untouched", story: "Low brick walls pull the horizon indoors. Even the brass cabinet pulls remain, softened by a century of hands.", tags: ["Historic", "Architect-forward"], year: 1912 },
  { title: "Barn under the cottonwoods", story: "A hayloft is now a library reached by ladder. The enormous doors still roll open for summer dinners and sudden thunderstorms.", tags: ["Adaptive reuse", "Remote / acreage"], year: 1887 },
  { title: "The triangular lake room", story: "An architect used the leftover wedge of a wooded lot. The result is all angles, reflections, and one improbable fireplace.", tags: ["Waterfront", "Truly weird"], year: 1974 },
  { title: "Tiny house with a giant porch", story: "The enclosed part measures only 420 square feet; the porch is larger. Life here is organized around shade, coffee, and whoever wanders up.", tags: ["Tiny", "Remote / acreage"], year: 2019 },
  { title: "Mushroom house in the pines", story: "Three round rooms gather beneath a shingled cap. There is not a straight interior wall, and somehow every chair finds its place.", tags: ["Truly weird", "Architect-forward"], year: 1971 },
  { title: "Stone keeper’s cottage", story: "Built for a canal keeper, the cottage has walls two feet thick and windows angled toward the old lock. Barges are gone; herons moved in.", tags: ["Historic", "Waterfront"], year: 1848 },
  { title: "Fire lookout turned refuge", story: "A single room on steel legs holds a bed, stove, and 360 degrees of sky. Water comes up by hand; sunsets arrive without effort.", tags: ["Off-grid", "Remote / acreage"], year: 1941 },
  { title: "Mid-century house of screens", story: "Sliding cedar screens change the rooms throughout the day. The house can be private, open, or somewhere wonderfully between.", tags: ["Architect-forward", "Historic"], year: 1959 },
  { title: "Church without the pews", story: "The nave is now a generous living room, but the colored afternoon light remains. An old hymn board quietly lists dinner guests.", tags: ["Adaptive reuse", "Historic"], year: 1906 },
  { title: "Houseboat with a garden roof", story: "Planters full of beach grass hide the roofline from shore. Below, every window sits at duck-eye level.", tags: ["Waterfront", "Truly weird"], year: 2015 },
  { title: "Solar cabin past the last road", story: "Everything needed for a week fits along one plywood wall. The rest of the room is reserved for mountains and changing light.", tags: ["Off-grid", "Remote / acreage", "Tiny"], year: 2022 },
]

const regions = [
  { label: "Maine", lat: 44.31, lng: -69.78, zip: "04901" },
  { label: "New Mexico", lat: 35.69, lng: -105.94, zip: "87501" },
  { label: "Oregon", lat: 44.05, lng: -121.32, zip: "97701" },
  { label: "Michigan", lat: 44.76, lng: -85.62, zip: "49684" },
]

export const places: Place[] = Array.from({ length: 72 }, (_, index) => {
  const concept = concepts[index % concepts.length]
  const region = regions[Math.floor(index / concepts.length)]
  const author = profiles[index % profiles.length]
  const imageIndex = index % photoIds.length
  const id = `place-${String(index + 1).padStart(2, "0")}`

  return {
    id,
    authorId: author.id,
    title: index < concepts.length ? concept.title : `${concept.title} · ${region.label}`,
    story: concept.story,
    location: region.label,
    address: index % 3 === 0 ? `${140 + index} Field Note Road, ${region.label} ${region.zip}` : undefined,
    zip: region.zip,
    lat: region.lat + ((index % 9) - 4) * 0.18,
    lng: region.lng + ((index % 7) - 3) * 0.22,
    tags: concept.tags,
    yearBuilt: concept.year,
    sqft: 420 + ((index * 137) % 2480),
    lotSize: index % 2 === 0 ? `${1 + (index % 12)} acres` : undefined,
    source: "seed",
    coverUrl: image(photoIds[imageIndex], 1000, 700 + (index % 4) * 150),
    photos: [
      image(photoIds[imageIndex], 1600, 1100),
      image(photoIds[(imageIndex + 7) % photoIds.length], 1200, 900),
      image(photoIds[(imageIndex + 13) % photoIds.length], 1200, 900),
    ],
    savedCount: 84 + ((index * 73) % 1900),
    publishedAt: new Date(2026, 7, 18 - (index % 28)).toISOString(),
  }
})

export const covens: Coven[] = [
  {
    id: "quiet-retreats",
    ownerId: "mara",
    title: "Quiet retreats",
    description: "Homes that make the rest of the world feel far away.",
    placeIds: ["place-01", "place-04", "place-14", "place-18", "place-23", "place-41"],
  },
  {
    id: "second-lives",
    ownerId: "mara",
    title: "Beautiful second lives",
    description: "Schools, barns, towers, and churches reimagined.",
    placeIds: ["place-03", "place-06", "place-09", "place-16", "place-27", "place-45"],
  },
  {
    id: "small-big",
    ownerId: "sol",
    title: "Small homes, big ideas",
    description: "Proof that generous living is not measured in square feet.",
    placeIds: ["place-02", "place-07", "place-11", "place-18", "place-38"],
  },
]

export function getPlace(id: string) {
  return places.find((place) => place.id === id)
}

export function getProfile(username: string) {
  return profiles.find((profile) => profile.username === username || profile.id === username)
}

export function getCoven(id: string) {
  return covens.find((coven) => coven.id === id)
}

export function getAuthor(authorId: string) {
  return profiles.find((profile) => profile.id === authorId) ?? profiles[0]
}
