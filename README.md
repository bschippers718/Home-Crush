# Home Crush

Home Crush is a Pinterest-style social network for exploring and sharing unusual homes. The core object is a **Place**: photographs, a short story, tags, and an optional address contributed by a person—not a scraped real estate listing.

The visual direction is an independent design annual: warm paper, large photography, editorial type, and quiet controls. The app includes:

- A responsive masonry Explore feed with 72 editorial seed Places
- Search and eight category filters
- Place stories, photo galleries, author attribution, approximate location, and saves
- Post-a-Find, profile, board, and lightweight map screens
- Clerk sign-in, sign-up, and user controls when configured
- Supabase Postgres, Row Level Security, and Storage support
- An optional, cached RentCast listing snapshot for a single contributed address
- A fully browsable local demo mode when external service keys are absent

## Run locally

Requirements: Node.js 20.9+ and pnpm.

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000). Empty environment values are valid: Explore, Place, Profile, Board, and Map use the bundled seed collection, while demo saves are kept in `localStorage`.

Useful checks:

```bash
pnpm lint
pnpm build
```

## Environment variables

| Variable | Required | Used for |
| --- | --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | No | Clerk browser SDK |
| `CLERK_SECRET_KEY` | No | Server-side authentication and protected mutations |
| `NEXT_PUBLIC_SUPABASE_URL` | No | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No | Public reads through RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | No | Server-only writes and photo uploads; never expose this value |
| `RENTCAST_API_KEY` | No | Server-only lookup of one contributed address |

Clerk mode is enabled only when both Clerk keys exist. Publishing and persisted saves/follows additionally require all three Supabase values. Add the same variables to the appropriate Vercel environments before deployment.

## Supabase setup

1. Create a Supabase project.
2. Open the SQL editor and paste/run `supabase/migrations/20260820112140_init_home_crush.sql`. It creates the schema, indexes, RLS policies, public `place-photos` bucket, example profiles/boards, and 72 rows marked `source = 'seed'`.
3. In Clerk, use **Connect with Supabase** so Clerk session tokens contain `role: authenticated`.
4. In Supabase, open **Authentication → Third-Party Auth** and add the Clerk integration.
5. Copy the project URL, anon key, and service-role key to `.env.local`.

The application performs public reads with the anon key. Authenticated writes go through server routes that verify Clerk and use the service-role key. The migration also includes direct-client RLS policies based on the Clerk token `sub` claim, so ownership remains enforced if the client integration is expanded later.

## Data and rights

Bundled Places are fictional editorial examples with original short stories and clearly attributed placeholder photography URLs from Unsplash. They are not live inventory and do not imply availability, ownership, or representation.

Community data is user-generated: people upload their own photos, write a story, choose tags, and may optionally add an address. Home Crush does not scrape or ingest Zillow, Redfin, Realtor.com, or any other listing portal, and it does not claim IDX or MLS display rights.

When `RENTCAST_API_KEY` is present and a Place has an address, the detail screen makes one server-only address query to RentCast's active sale endpoint. Next.js caches that response for about 24 hours. A matching result is displayed narrowly as “Currently listed · $X · Agent,” with a verification note. No key means no lookup and no listing badge.

## Deploy to Vercel

Import the repository into Vercel, select the default Next.js settings, add the environment variables you intend to use, and deploy. The app builds and runs without credentials in demo mode.
