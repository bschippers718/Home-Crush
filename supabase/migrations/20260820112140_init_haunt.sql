create table public.profiles (
  clerk_id text primary key,
  username text not null unique check (username ~ '^[a-zA-Z0-9._-]{3,40}$'),
  display_name text not null,
  bio text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.places (
  id text primary key default gen_random_uuid()::text,
  author_id text not null references public.profiles(clerk_id) on delete cascade,
  title text not null check (char_length(title) between 3 and 100),
  story text not null check (char_length(story) between 30 and 1200),
  location text not null,
  address text,
  outbound_zillow_url text,
  zillow_zpid text,
  zip text check (zip is null or zip ~ '^[0-9]{5}$'),
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  tags text[] not null default '{}',
  year_built integer,
  sqft integer check (sqft > 0),
  lot_size text,
  source text not null default 'community' check (source in ('seed', 'community')),
  listing_status text,
  listing_price numeric,
  listing_agent text,
  listing_mls text,
  listing_checked_at timestamptz,
  cover_url text not null,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.place_photos (
  id bigint generated always as identity primary key,
  place_id text not null references public.places(id) on delete cascade,
  url text not null,
  storage_path text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.covens (
  id text primary key default gen_random_uuid()::text,
  owner_id text not null references public.profiles(clerk_id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  description text,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, title)
);

create table public.coven_saves (
  coven_id text not null references public.covens(id) on delete cascade,
  place_id text not null references public.places(id) on delete cascade,
  saved_by text not null references public.profiles(clerk_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (coven_id, place_id)
);

create table public.follows (
  follower_id text not null references public.profiles(clerk_id) on delete cascade,
  following_id text not null references public.profiles(clerk_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create table public.place_reactions (
  place_id text not null references public.places(id) on delete cascade,
  user_id text not null,
  reaction text not null check (reaction in ('live_here', 'haunts_me', 'film_here', 'too_much')),
  created_at timestamptz not null default now(),
  primary key (place_id, user_id)
);

create table public.daily_haunt_visits (
  user_id text not null,
  visit_date date not null,
  created_at timestamptz not null default now(),
  primary key (user_id, visit_date)
);

create table public.daily_haunt_sets (
  haunt_date date primary key,
  place_ids text[] not null check (cardinality(place_ids) = 7),
  created_at timestamptz not null default now()
);

create table public.zillow_market_snapshots (
  geography text not null check (geography in ('zip', 'metro')),
  region_id text not null,
  region_name text not null,
  state text,
  as_of date not null,
  typical_value numeric,
  for_sale_inventory numeric,
  new_listings numeric,
  median_list_price numeric,
  days_to_pending numeric,
  refreshed_at timestamptz not null default now(),
  primary key (geography, region_id)
);

create index places_created_at_idx on public.places (created_at desc) where is_published;
create index places_tags_idx on public.places using gin (tags);
create index places_author_idx on public.places (author_id);
create index place_photos_place_idx on public.place_photos (place_id, sort_order);
create index coven_saves_place_idx on public.coven_saves (place_id);
create index follows_following_idx on public.follows (following_id);
create index place_reactions_place_idx on public.place_reactions (place_id);
create index daily_haunt_visits_user_date_idx on public.daily_haunt_visits (user_id, visit_date desc);

alter table public.profiles enable row level security;
alter table public.places enable row level security;
alter table public.place_photos enable row level security;
alter table public.covens enable row level security;
alter table public.coven_saves enable row level security;
alter table public.follows enable row level security;
alter table public.place_reactions enable row level security;
alter table public.daily_haunt_visits enable row level security;
alter table public.daily_haunt_sets enable row level security;
alter table public.zillow_market_snapshots enable row level security;

create policy "Profiles are publicly readable" on public.profiles for select using (true);
create policy "Users create their own profile" on public.profiles for insert to authenticated
  with check (clerk_id = (select auth.jwt()->>'sub'));
create policy "Users update their own profile" on public.profiles for update to authenticated
  using (clerk_id = (select auth.jwt()->>'sub'))
  with check (clerk_id = (select auth.jwt()->>'sub'));

create policy "Published places are publicly readable" on public.places for select
  using (is_published or author_id = (select auth.jwt()->>'sub'));
create policy "Users create their own places" on public.places for insert to authenticated
  with check (author_id = (select auth.jwt()->>'sub') and source = 'community');
create policy "Users update their own places" on public.places for update to authenticated
  using (author_id = (select auth.jwt()->>'sub'))
  with check (author_id = (select auth.jwt()->>'sub') and source = 'community');
create policy "Users delete their own places" on public.places for delete to authenticated
  using (author_id = (select auth.jwt()->>'sub') and source = 'community');

create policy "Published place photos are publicly readable" on public.place_photos for select
  using (exists (select 1 from public.places where places.id = place_photos.place_id and places.is_published));
create policy "Authors manage place photos" on public.place_photos for all to authenticated
  using (exists (select 1 from public.places where places.id = place_photos.place_id and places.author_id = (select auth.jwt()->>'sub')))
  with check (exists (select 1 from public.places where places.id = place_photos.place_id and places.author_id = (select auth.jwt()->>'sub')));

create policy "Public covens are readable" on public.covens for select
  using (is_public or owner_id = (select auth.jwt()->>'sub'));
create policy "Users create their own covens" on public.covens for insert to authenticated
  with check (owner_id = (select auth.jwt()->>'sub'));
create policy "Users update their own covens" on public.covens for update to authenticated
  using (owner_id = (select auth.jwt()->>'sub'))
  with check (owner_id = (select auth.jwt()->>'sub'));
create policy "Users delete their own covens" on public.covens for delete to authenticated
  using (owner_id = (select auth.jwt()->>'sub'));

create policy "Public coven saves are readable" on public.coven_saves for select
  using (exists (select 1 from public.covens where covens.id = coven_saves.coven_id and (covens.is_public or covens.owner_id = (select auth.jwt()->>'sub'))));
create policy "Coven owners create saves" on public.coven_saves for insert to authenticated
  with check (
    saved_by = (select auth.jwt()->>'sub')
    and exists (select 1 from public.covens where covens.id = coven_saves.coven_id and covens.owner_id = (select auth.jwt()->>'sub'))
  );
create policy "Coven owners delete saves" on public.coven_saves for delete to authenticated
  using (exists (select 1 from public.covens where covens.id = coven_saves.coven_id and covens.owner_id = (select auth.jwt()->>'sub')));

create policy "Follows are publicly readable" on public.follows for select using (true);
create policy "Users create their own follows" on public.follows for insert to authenticated
  with check (follower_id = (select auth.jwt()->>'sub'));
create policy "Users remove their own follows" on public.follows for delete to authenticated
  using (follower_id = (select auth.jwt()->>'sub'));

create policy "Reactions are publicly readable" on public.place_reactions for select using (true);
create policy "Users create their own reactions" on public.place_reactions for insert to authenticated
  with check (user_id = (select auth.jwt()->>'sub'));
create policy "Users update their own reactions" on public.place_reactions for update to authenticated
  using (user_id = (select auth.jwt()->>'sub'))
  with check (user_id = (select auth.jwt()->>'sub'));
create policy "Users remove their own reactions" on public.place_reactions for delete to authenticated
  using (user_id = (select auth.jwt()->>'sub'));

create policy "Users read their own Daily Haunt visits" on public.daily_haunt_visits for select to authenticated
  using (user_id = (select auth.jwt()->>'sub'));
create policy "Users create their own Daily Haunt visits" on public.daily_haunt_visits for insert to authenticated
  with check (user_id = (select auth.jwt()->>'sub'));

create policy "Daily Haunt sets are publicly readable" on public.daily_haunt_sets for select using (true);

create policy "Zillow Research snapshots are publicly readable" on public.zillow_market_snapshots for select using (true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('place-photos', 'place-photos', true, 10000000, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Authenticated users upload to their folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'place-photos' and (storage.foldername(name))[1] = (select auth.jwt()->>'sub'));
create policy "Users update photos in their folder" on storage.objects for update to authenticated
  using (bucket_id = 'place-photos' and (storage.foldername(name))[1] = (select auth.jwt()->>'sub'))
  with check (bucket_id = 'place-photos' and (storage.foldername(name))[1] = (select auth.jwt()->>'sub'));
create policy "Users delete photos in their folder" on storage.objects for delete to authenticated
  using (bucket_id = 'place-photos' and (storage.foldername(name))[1] = (select auth.jwt()->>'sub'));

insert into public.profiles (clerk_id, username, display_name, bio, avatar_url) values
  ('mara', 'mara.wanders', 'Mara Bell', 'Old houses, patient renovations, and roads that turn to gravel.', 'https://i.pravatar.cc/240?img=47'),
  ('sol', 'sol.builds', 'Sol Rivera', 'Designer documenting small spaces with oversized ideas.', 'https://i.pravatar.cc/240?img=12'),
  ('ellis', 'ellis.outthere', 'Ellis North', 'Field notes from cabins, islands, and homes at the edge.', 'https://i.pravatar.cc/240?img=33'),
  ('jo', 'jo.after', 'Jo Adebayo', 'Architecture writer. Especially fond of second lives.', 'https://i.pravatar.cc/240?img=5'),
  ('ana', 'ana.materials', 'Ana Kim', 'Concrete, timber, stone, and the stories they keep.', 'https://i.pravatar.cc/240?img=25'),
  ('theo', 'theo.oddcorners', 'Theo Grant', 'Collecting homes that make absolutely no sense—in a good way.', 'https://i.pravatar.cc/240?img=68')
on conflict (clerk_id) do nothing;

-- Run supabase/seed.sql after this schema migration to load the 40 individually
-- written editorial Places. The seed file is generated from lib/seed.ts.

insert into public.covens (id, owner_id, title, description) values
  ('quiet-retreats', 'mara', 'Quiet retreats', 'Homes that make the rest of the world feel far away.'),
  ('second-lives', 'mara', 'Beautiful second lives', 'Schools, barns, towers, and churches reimagined.'),
  ('small-big', 'sol', 'Small homes, big ideas', 'Proof that generous living is not measured in square feet.')
on conflict (id) do nothing;

insert into public.coven_saves (coven_id, place_id, saved_by)
select 'quiet-retreats', id, 'mara' from public.places where id in ('place-01','place-04','place-14','place-18','place-23','place-31')
on conflict do nothing;
insert into public.coven_saves (coven_id, place_id, saved_by)
select 'second-lives', id, 'mara' from public.places where id in ('place-03','place-06','place-09','place-16','place-27','place-35')
on conflict do nothing;
insert into public.coven_saves (coven_id, place_id, saved_by)
select 'small-big', id, 'sol' from public.places where id in ('place-02','place-07','place-11','place-18','place-38')
on conflict do nothing;

-- Committed fallback vintage generated from official Zillow Research ZIP CSVs.
insert into public.zillow_market_snapshots
  (geography, region_id, region_name, state, as_of, typical_value, for_sale_inventory, new_listings, median_list_price, days_to_pending)
values
  ('zip', '04901', '04901', 'ME', '2026-07-31', 276867.9173312507, 84, 37, 299417, 24),
  ('zip', '87501', '87501', 'NM', '2026-07-31', 750721.6750488366, 182, 45, 943333, 73),
  ('zip', '97701', '97701', 'OR', '2026-07-31', 607437.60711677, 213, 68, 653317, 40),
  ('zip', '49684', '49684', 'MI', '2026-07-31', 492687.11490573426, 180, 64, 624217, 35)
on conflict (geography, region_id) do update set
  as_of = excluded.as_of,
  typical_value = excluded.typical_value,
  for_sale_inventory = excluded.for_sale_inventory,
  new_listings = excluded.new_listings,
  median_list_price = excluded.median_list_price,
  days_to_pending = excluded.days_to_pending;
