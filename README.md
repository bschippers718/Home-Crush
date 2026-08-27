# Haunt

**Houses that stay with you.**

Haunt is a Zillow Research market tape with a social layer for houses people cannot forget. Official aggregate ZIP/metro data is the entry point; a Place adds an outbound Zillow URL, a person’s own photographs, and a short note. Haunt never scrapes listing HTML or imports listing photos.

## What ships

- Zillow Research ZIP table and featured-metro tape with direct feed filtering
- Raw stacked Place feed with Zillow metrics in every item’s data strip
- Black/lime visual system using Syne and IBM Plex Mono
- **Daily Haunt:** seven deterministic picks per America/New_York calendar day, including community Places, with signed-in streaks
- Place stories, galleries, reactions, designed Open Graph share cards, and approximate map pins
- Four reactions: “I’d live here,” “This haunts me,” “I’d film here,” and “Too much”
- **Covens** for gathering saved Places, plus profiles and follows
- Signed-in Pin a House flow led by a required Zillow URL, with Supabase Storage uploads
- Official Zillow Research ZIP/metro snapshots and refresh vintage in the global header
- Optional RentCast address-level listing overlay
- Full seed fallback when Clerk or Supabase is absent

## Run locally

Requires Node.js 20.9+ and pnpm.

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Empty environment values are valid. Explore, Daily Haunt, Place, Profile, Coven, and Map use committed data; demo saves and reactions use `localStorage`.

```bash
pnpm lint
pnpm build
```

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | No | Clerk browser SDK |
| `CLERK_SECRET_KEY` | No | Server authentication and protected mutations |
| `NEXT_PUBLIC_SUPABASE_URL` | No | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No | Public reads protected by RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | No | Server-only writes, refreshes, and uploads |
| `RENTCAST_API_KEY` | No | Server-only single-address listing overlay |
| `BRIDGE_SERVER_TOKEN` | No | Reserved for approved Bridge access; the stub is intentionally unused |
| `CRON_SECRET` | For cron | Protects the Zillow Research refresh endpoint |

Clerk mode requires both Clerk keys. Persisted posts, covens, reactions, follows, streaks, and uploads additionally require Supabase.

## Supabase

1. Create a Supabase project.
2. Run `supabase/migrations/20260820112140_init_haunt.sql` in the SQL editor. It creates profiles, Places, photos, covens, reactions, follows, Daily Haunt visits, Zillow Research snapshots, indexes, RLS policies, and the public photo bucket.
3. Run `supabase/seed.sql` to load the same 40 individually written editorial Places used by local fallback mode. Regenerate it after editorial changes with `pnpm generate:seed`.
4. Use Clerk’s **Connect with Supabase** setup so session tokens contain `role: authenticated`.
5. Add Clerk under Supabase **Authentication → Third-Party Auth**.
6. Add project credentials to `.env.local`.

Public reads use the anon key. Server mutations verify Clerk before using the service role. Direct-client RLS policies use the Clerk token `sub` claim and are included for future expansion.

## Zillow Research data

Haunt’s official Zillow data is aggregate **Zillow Research public CSV data**, not listing data:

- Zillow Home Value Index (ZHVI), shown as typical ZIP value
- For-sale inventory
- New listings
- Median list price
- Mean days to pending

The app reads `data/zillow-research.json` first-class as a committed fallback for seed ZIPs. The current file records its source URL, generation time, and data vintage. Refresh it locally with:

```bash
pnpm refresh:zillow
```

`scripts/refresh-zillow-research.ts` streams the official CSV endpoints, keeps only the 40 seed ZIPs by default, rewrites the committed seed snapshot, and also upserts Supabase when credentials exist. `pnpm refresh:zillow -- --all` is a deliberately heavy local/admin operation for ingesting every ZIP and metro; it is never used by the production cron.

`vercel.json` invokes `/api/cron/zillow-research` each Wednesday at 10:00 UTC, after Zillow’s usual Tuesday update. The route streams each series and stores only the 40 seed ZIPs plus ten featured metros; set `CRON_SECRET` in Vercel. Monthly series are generally updated around the 16th. Zillow occasionally changes CSV paths, so refresh failures are surfaced rather than silently substituting values.

Every market panel says **“Data provided by Zillow Research”**, links to [Zillow Research Housing Data](https://www.zillow.com/research/data/), identifies the ZIP and vintage, and explains that ZHVI is aggregate market context—not an appraisal for a Place.

## Listings and outbound Zillow links

`lib/data/listings.ts` keeps listing providers separate from Zillow Research:

- RentCast is optional and performs one cached address lookup when `RENTCAST_API_KEY` exists.
- Bridge is an inert provider stub. Listing-level Zillow/MLS access requires partner approval; apply through [Bridge Interactive](https://www.bridgeinteractive.com/).
- “Open on Zillow” uses either the contributor-submitted Zillow URL or a constructed outbound address-search URL. Haunt never fetches that page.

Haunt does not scrape Zillow, Redfin, Realtor.com, or any listing portal. It uses no RapidAPI Zillow wrapper, Zillapi, or RealtyAPI. It does not call aggregate Research metrics listing inventory, and it does not claim IDX/MLS display rights.

## Data and media

The bundled 40 Places are individually written editorial pins marked `source = 'seed'`, with distinct towns, stories, real ZIPs, constructed outbound Zillow address-search URLs, and placeholder Unsplash image URLs. They are clearly labeled editorial pins and do not imply Zillow listing status, ownership, representation, or availability. Community Places are user-generated; contributors submit a Zillow URL but must own or have permission to share every uploaded image.

Community town/address text is geocoded once at publish time with Nominatim so the find can appear approximately on the map. Geocoding data is © OpenStreetMap contributors.

## Deploy

Import the existing GitHub repository into Vercel, use the default Next.js settings, add only the environment variables you need, and deploy. Haunt builds and remains browsable without credentials.
