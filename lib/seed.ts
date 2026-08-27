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
  "photo-1600585152915-d208bec867a1",
]

const image = (id: string, width = 1200, height = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&h=${height}&q=82`
const zillowSearch = (address: string) =>
  `https://www.zillow.com/homes/${encodeURIComponent(address)}_rb/`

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

export const hauntNeighbor: Profile = {
  id: "haunt-neighbor",
  username: "neighbor",
  displayName: "Haunt neighbor",
  bio: "A member of the Haunt community.",
  avatarUrl: "",
  followers: 0,
  following: 0,
}

const editorialPlaces: Array<{
  title: string
  story: string
  location: string
  zip: string
  lat: number
  lng: number
  tags: PlaceTag[]
  yearBuilt: number
  sqft: number
  lotSize?: string
}> = [
  { title: "The tide-clock cottage", story: "Every room faces the reversing falls, and the kitchen clock is set to the tide instead of the hour. At dusk, the cedar walls turn the color of weak tea.", location: "Blue Hill, Maine", zip: "04614", lat: 44.41, lng: -68.59, tags: ["Historic", "Waterfront"], yearBuilt: 1884, sqft: 1180, lotSize: "1.8 acres" },
  { title: "A courtyard for moonlight", story: "Three adobe rooms gather around a square of crushed shell. The only decoration is a slot in the west wall that catches the full moon twice each year.", location: "Marfa, Texas", zip: "79843", lat: 30.31, lng: -104.02, tags: ["Architect-forward", "Off-grid"], yearBuilt: 2018, sqft: 940, lotSize: "6 acres" },
  { title: "The net-mender’s blue room", story: "A retired net shed keeps its salt-stained floor and one enormous worktable. The sleeping loft was added like a ship’s bunk, tucked beneath the rafters.", location: "Astoria, Oregon", zip: "97103", lat: 46.19, lng: -123.83, tags: ["Adaptive reuse", "Waterfront", "Tiny"], yearBuilt: 1926, sqft: 610 },
  { title: "Schoolhouse at the end of County 8", story: "The cloakroom became a pantry, but the slate boards stayed. Every September, migrating cranes gather in the cut field beyond the old playground.", location: "Lanesboro, Minnesota", zip: "55949", lat: 43.72, lng: -91.98, tags: ["Historic", "Adaptive reuse", "Remote / acreage"], yearBuilt: 1897, sqft: 1720, lotSize: "4.2 acres" },
  { title: "The boulder that became a bedroom", story: "Instead of moving the granite outcrop, the builders wrapped a tiny house around it. At night the stone holds the day’s heat beside the bed.", location: "Joshua Tree, California", zip: "92252", lat: 34.13, lng: -116.32, tags: ["Tiny", "Truly weird", "Off-grid"], yearBuilt: 2021, sqft: 520, lotSize: "5 acres" },
  { title: "Tin chapel under a dark sky", story: "A corrugated mission hall now holds one long room and a kitchen no wider than a pew. The bell still works, though the nearest neighbor is seven miles away.", location: "Terlingua, Texas", zip: "79852", lat: 29.32, lng: -103.61, tags: ["Adaptive reuse", "Remote / acreage", "Off-grid"], yearBuilt: 1938, sqft: 860, lotSize: "18 acres" },
  { title: "The house with twelve thresholds", story: "Rooms open onto rooms, porches, and pocket gardens without a central hall. You can cross the whole house in six different ways and never take the same route.", location: "Port Townsend, Washington", zip: "98368", lat: 48.12, lng: -122.76, tags: ["Historic", "Truly weird"], yearBuilt: 1889, sqft: 2460 },
  { title: "A limestone room above Main Street", story: "The narrow shopfront downstairs still has its pressed-tin ceiling. Upstairs, a single arched window frames the church steeples and the evening freight train.", location: "Galena, Illinois", zip: "61036", lat: 42.42, lng: -90.43, tags: ["Historic", "Adaptive reuse"], yearBuilt: 1856, sqft: 1380 },
  { title: "The cliffside octagon", story: "Eight walls were supposed to tame the steep site. Instead they made a house where every room feels slightly in motion and the valley appears in fragments.", location: "Eureka Springs, Arkansas", zip: "72632", lat: 36.40, lng: -93.74, tags: ["Truly weird", "Remote / acreage"], yearBuilt: 1973, sqft: 1540, lotSize: "2.6 acres" },
  { title: "Sailmaker’s house in white", story: "The attic once held bolts of canvas long enough for schooner sails. Its new owners left the floor unpainted, with cut marks and chalk sums still visible.", location: "Bristol, Rhode Island", zip: "02809", lat: 41.68, lng: -71.27, tags: ["Historic", "Waterfront"], yearBuilt: 1812, sqft: 2240 },
  { title: "The copper miner’s glass box", story: "A black steel addition hovers behind a two-room miner’s shack. From the street it disappears; from inside, the canyon fills an entire wall.", location: "Bisbee, Arizona", zip: "85603", lat: 31.45, lng: -109.93, tags: ["Historic", "Architect-forward"], yearBuilt: 1904, sqft: 1020 },
  { title: "Ribbon factory with a velvet stair", story: "The looms are gone, but their floor bolts make a dotted path through the living room. A theatrical red stair now climbs through the old freight opening.", location: "Hudson, New York", zip: "12534", lat: 42.25, lng: -73.79, tags: ["Adaptive reuse", "Architect-forward"], yearBuilt: 1911, sqft: 3100 },
  { title: "Mud house behind the acequia", story: "Water reaches the orchard before it reaches the house. Thick earth walls hold the cool, while a hand-carved gutter announces every summer storm.", location: "Taos, New Mexico", zip: "87571", lat: 36.41, lng: -105.57, tags: ["Historic", "Off-grid"], yearBuilt: 1798, sqft: 1320, lotSize: "3 acres" },
  { title: "The cherry-red observation deck", story: "A modest ranch house hides beneath an outrageous rooftop room. It was built for watching weather cross the bay and has no purpose beyond looking.", location: "Traverse City, Michigan", zip: "49684", lat: 44.76, lng: -85.62, tags: ["Waterfront", "Truly weird"], yearBuilt: 1962, sqft: 1880 },
  { title: "A ski cabin folded like paper", story: "The roof drops almost to the snow, then lifts toward the mountain in one sharp gesture. Inside, the staircase doubles as shelving, seating, and firewood storage.", location: "Stowe, Vermont", zip: "05672", lat: 44.47, lng: -72.69, tags: ["Architect-forward", "Tiny"], yearBuilt: 2016, sqft: 780, lotSize: "1.2 acres" },
  { title: "The porch that outlived the house", story: "After a hurricane, only the deep masonry porch remained. The replacement house was designed around it, so every room begins with the old arches.", location: "Beaufort, South Carolina", zip: "29902", lat: 32.43, lng: -80.67, tags: ["Historic", "Architect-forward"], yearBuilt: 2012, sqft: 2050 },
  { title: "River bluff radio station", story: "The broadcast booth is now a reading room, still lined with cork and wonderfully quiet. A red warning bulb above the door glows whenever the record player starts.", location: "Vicksburg, Mississippi", zip: "39180", lat: 32.35, lng: -90.88, tags: ["Adaptive reuse", "Truly weird"], yearBuilt: 1947, sqft: 1490 },
  { title: "The avalanche-window cabin", story: "One side is buried in the slope; the other is a single reinforced window aimed down valley. Snow closes the road each winter, which is part of the arrangement.", location: "Ouray, Colorado", zip: "81427", lat: 38.02, lng: -107.67, tags: ["Off-grid", "Remote / acreage"], yearBuilt: 1981, sqft: 890, lotSize: "7 acres" },
  { title: "Cypress house on three bridges", story: "The rooms sit on separate concrete piers with glazed walkways between them. Fog moves below the bedroom as if the house were crossing a slow river.", location: "Mendocino, California", zip: "95460", lat: 39.31, lng: -123.80, tags: ["Architect-forward", "Waterfront"], yearBuilt: 2009, sqft: 1760, lotSize: "2 acres" },
  { title: "The ferry captain’s narrow house", story: "Only fourteen feet wide, it stretches from harbor street to a hidden pear garden. The stair rail was bent from a retired ferry’s brass handhold.", location: "Friday Harbor, Washington", zip: "98250", lat: 48.53, lng: -123.02, tags: ["Tiny", "Waterfront", "Historic"], yearBuilt: 1919, sqft: 980 },
  { title: "A greenhouse wearing a brick coat", story: "A Victorian shell surrounds a new glass room where the dining table sits among citrus trees. In winter, snow collects on the old roofline above it.", location: "Northampton, Massachusetts", zip: "01060", lat: 42.33, lng: -72.64, tags: ["Historic", "Architect-forward"], yearBuilt: 1876, sqft: 2160 },
  { title: "Smokehouse with a listening loft", story: "The soot-blackened masonry was sealed, not scrubbed away. A tiny loft above the kitchen was tuned for one chair, one guitar, and the sound of rain on tin.", location: "Lockhart, Texas", zip: "78644", lat: 29.88, lng: -97.67, tags: ["Adaptive reuse", "Tiny"], yearBuilt: 1908, sqft: 640 },
  { title: "The crooked assay office", story: "Mining subsidence left the floor six inches out of level. Rather than straighten it, the renovation uses stepped cabinets and a dining table with four different legs.", location: "Deadwood, South Dakota", zip: "57732", lat: 44.38, lng: -103.73, tags: ["Historic", "Truly weird"], yearBuilt: 1879, sqft: 1210 },
  { title: "Dune house with a disappearing hall", story: "A sliding wall closes the bedrooms and turns the central hall into a gallery. Open it again and lake wind runs through the entire house.", location: "Saugatuck, Michigan", zip: "49453", lat: 42.66, lng: -86.20, tags: ["Waterfront", "Architect-forward"], yearBuilt: 1967, sqft: 1680 },
  { title: "The halibut shack on stilts", story: "At the highest tide, water gathers beneath the kitchen floor. The house is reached by a timber walk, and groceries arrive in a wheelbarrow.", location: "Homer, Alaska", zip: "99603", lat: 59.64, lng: -151.55, tags: ["Waterfront", "Remote / acreage", "Tiny"], yearBuilt: 1952, sqft: 720 },
  { title: "Sunken cedar house", story: "From the lane, only a planted roof and chimney are visible. The rooms step down toward the river, each with a lower ceiling and a quieter view.", location: "Ketchum, Idaho", zip: "83340", lat: 43.68, lng: -114.36, tags: ["Architect-forward", "Off-grid"], yearBuilt: 2014, sqft: 1940, lotSize: "4 acres" },
  { title: "The mineral bath motel room", story: "Six roadside units became one long house, connected by an indoor arcade. Room numbers remain above the doors, and the office window now serves breakfast.", location: "Truth or Consequences, New Mexico", zip: "87901", lat: 33.13, lng: -107.25, tags: ["Adaptive reuse", "Truly weird"], yearBuilt: 1954, sqft: 2380 },
  { title: "A tiny tower for thunderstorms", story: "A retired meteorologist built four stacked rooms no larger than a picnic blanket. The top floor contains only windows, a chair, and a copper lightning rod.", location: "Yellow Springs, Ohio", zip: "45387", lat: 39.81, lng: -83.89, tags: ["Tiny", "Truly weird"], yearBuilt: 1996, sqft: 480 },
  { title: "Railcar beneath the cottonwoods", story: "The sleeping car still has its walnut compartments and little brass ladders. A low adobe room beside it handles the practical business of cooking and bathing.", location: "Salida, Colorado", zip: "81201", lat: 38.53, lng: -106.00, tags: ["Adaptive reuse", "Remote / acreage"], yearBuilt: 1923, sqft: 1100, lotSize: "9 acres" },
  { title: "The bay window house without walls", story: "Four enormous bay windows meet at their corners around a compact service core. Curtains, not walls, decide how many rooms the house has today.", location: "Fairhope, Alabama", zip: "36532", lat: 30.52, lng: -87.90, tags: ["Architect-forward", "Waterfront"], yearBuilt: 2020, sqft: 1260 },
  { title: "A ballroom divided by books", story: "A faded mansion’s ballroom was too grand for daily life, so freestanding shelves make smaller rooms without touching the plasterwork. The ceiling floats above them like weather.", location: "Natchez, Mississippi", zip: "39120", lat: 31.56, lng: -91.40, tags: ["Historic", "Adaptive reuse"], yearBuilt: 1841, sqft: 4200, lotSize: "2.4 acres" },
  { title: "The harmonist’s quiet cube", story: "A nearly windowless brick house opens only to an interior garden. Its proportions follow an old communal settlement grid, but the rooms feel startlingly modern.", location: "New Harmony, Indiana", zip: "47631", lat: 38.13, lng: -87.94, tags: ["Historic", "Architect-forward"], yearBuilt: 1869, sqft: 1440 },
  { title: "Storm shutters painted like flags", story: "The little island house changes color when a storm approaches: twelve mismatched shutters swing closed across the pale walls. Inside, every hook has a story.", location: "Ocracoke, North Carolina", zip: "27960", lat: 35.11, lng: -75.98, tags: ["Waterfront", "Historic", "Tiny"], yearBuilt: 1901, sqft: 840 },
  { title: "The switchback stone studio", story: "Built into a former gravity railroad grade, the house turns twice around the mountain. Each bend belongs to a different decade and a different local mason.", location: "Jim Thorpe, Pennsylvania", zip: "18229", lat: 40.88, lng: -75.73, tags: ["Historic", "Truly weird"], yearBuilt: 1888, sqft: 1810 },
  { title: "Sheep barn with a star ceiling", story: "The roof boards were drilled with hundreds of tiny holes and backed with glass. Daylight appears as constellations across the dark interior; at night, the effect reverses.", location: "Cody, Wyoming", zip: "82414", lat: 44.53, lng: -109.06, tags: ["Adaptive reuse", "Remote / acreage"], yearBuilt: 1916, sqft: 1590, lotSize: "32 acres" },
  { title: "The pink granite gatehouse", story: "A gatehouse survived after the estate behind it disappeared. Its turret holds a circular bath, and the original bell still rings in an empty meadow.", location: "Camden, Maine", zip: "04843", lat: 44.21, lng: -69.06, tags: ["Historic", "Truly weird"], yearBuilt: 1893, sqft: 1340, lotSize: "5 acres" },
  { title: "Pool house turned inside out", story: "The pool runs through the center of the plan beneath a retractable roof. Living rooms occupy the old deck, complete with depth markers set into the terrazzo.", location: "Palm Springs, California", zip: "92262", lat: 33.83, lng: -116.55, tags: ["Architect-forward", "Truly weird"], yearBuilt: 1961, sqft: 2320 },
  { title: "The gorge-side drafting room", story: "An engineer’s studio cantilevers over shale with drawers built for maps the size of dining tables. The new kitchen fits entirely inside one former blueprint cabinet.", location: "Ithaca, New York", zip: "14850", lat: 42.44, lng: -76.50, tags: ["Adaptive reuse", "Waterfront"], yearBuilt: 1936, sqft: 1270 },
  { title: "Round barn, square rooms", story: "Four timber boxes sit inside the circular shell without reaching its roof. Walking between them feels like moving through an indoor village under one enormous sky.", location: "Decorah, Iowa", zip: "52101", lat: 43.30, lng: -91.79, tags: ["Adaptive reuse", "Remote / acreage"], yearBuilt: 1902, sqft: 2860, lotSize: "11 acres" },
  { title: "Orchard house with a wind wall", story: "A curved stone wall catches the gorge wind before it reaches the house. Pear trees grow in its lee, and every room opens toward their crooked rows.", location: "Hood River, Oregon", zip: "97031", lat: 45.71, lng: -121.52, tags: ["Architect-forward", "Remote / acreage"], yearBuilt: 2017, sqft: 1840, lotSize: "8 acres" },
]

export const places: Place[] = editorialPlaces.map((editorial, index) => {
  const author = profiles[index % profiles.length]
  const imageIndex = index % photoIds.length
  const id = `place-${String(index + 1).padStart(2, "0")}`
  const address = `${140 + index} Field Note Road, ${editorial.location} ${editorial.zip}`

  return {
    id,
    authorId: author.id,
    author,
    title: editorial.title,
    story: editorial.story,
    location: editorial.location,
    address,
    outboundZillowUrl: zillowSearch(address),
    zip: editorial.zip,
    lat: editorial.lat,
    lng: editorial.lng,
    tags: editorial.tags,
    yearBuilt: editorial.yearBuilt,
    sqft: editorial.sqft,
    lotSize: editorial.lotSize,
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
    placeIds: ["place-01", "place-04", "place-14", "place-18", "place-23", "place-31"],
  },
  {
    id: "second-lives",
    ownerId: "mara",
    title: "Beautiful second lives",
    description: "Schools, barns, towers, and churches reimagined.",
    placeIds: ["place-03", "place-06", "place-09", "place-16", "place-27", "place-35"],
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
  return profiles.find((profile) => profile.id === authorId) ?? hauntNeighbor
}
