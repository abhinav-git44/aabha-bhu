-- ============================================================
-- AABHA BHU Guest House — Complete PostgreSQL Database Schema
-- Supabase → SQL Editor → paste & Run
--
-- Tables: profiles · admins · room_categories · rooms
--         room_images · room_availability · bookings
--         guest_details · payments · reviews
--         contact_messages · audit_logs
-- ============================================================

-- ─────────────────────────────────────────────────────────────
-- 0. EXTENSIONS
-- ─────────────────────────────────────────────────────────────
create extension if not exists "uuid-ossp";       -- uuid_generate_v4()
create extension if not exists "pgcrypto";        -- gen_random_uuid(), crypt()
create extension if not exists "btree_gist";      -- exclusion constraint on room_id + daterange

-- ─────────────────────────────────────────────────────────────
-- 1. ENUM TYPES
-- ─────────────────────────────────────────────────────────────
do $$ begin
  create type user_role        as enum ('guest','staff','admin','super_admin');
  create type booking_status   as enum ('pending','confirmed','checked_in','checked_out','cancelled','rejected','no_show');
  create type payment_status   as enum ('created','paid','failed','refunded','partially_refunded');
  create type id_doc_type      as enum ('aadhaar','passport','pan','voter_id','driving_license','employee_id','other');
  create type room_status_type as enum ('available','maintenance','renovation','inactive');
  create type block_type       as enum ('maintenance','cleaning','reserved','admin','seasonal_closure');
exception when duplicate_object then null;
end $$;

-- ─────────────────────────────────────────────────────────────
-- 2. SEQUENCES
-- ─────────────────────────────────────────────────────────────
create sequence if not exists booking_seq   start 1 increment 1;
create sequence if not exists audit_log_seq start 1 increment 1;

-- ─────────────────────────────────────────────────────────────
-- 3. ADMIN HELPER  (used by RLS — SECURITY DEFINER bypasses
--    the policy on profiles itself)
-- ─────────────────────────────────────────────────────────────
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role in ('admin','super_admin')
  );
$$;

-- ─────────────────────────────────────────────────────────────
-- 4. UPDATED_AT TRIGGER (shared by multiple tables)
-- ─────────────────────────────────────────────────────────────
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =====================================================================
-- TABLE 1: PROFILES  (one row per auth.users entry)
-- Relationship: auth.users 1──1 profiles
-- =====================================================================
create table if not exists public.profiles (
  id          uuid        primary key references auth.users(id) on delete cascade,

  -- Identity
  full_name   text        not null default '',
  email       text        not null,
  phone       text,                                    -- 10-digit, no country code
  avatar_url  text,

  -- Government ID (optional — filled at booking or check-in)
  id_type     id_doc_type,
  id_number   text,

  -- Access control
  role        user_role   not null default 'guest',
  is_verified boolean     not null default false,      -- email/phone verified
  is_blocked  boolean     not null default false,      -- admin can block spammers

  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Auto-create profile when a user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    new.raw_user_meta_data->>'phone'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.touch_updated_at();

-- =====================================================================
-- TABLE 2: ADMINS  (extra metadata for admin/staff profiles)
-- Relationship: profiles 1──0..1 admins
-- Only profiles with role IN ('admin','super_admin','staff') have a row here
-- =====================================================================
create table if not exists public.admins (
  id            uuid        primary key references public.profiles(id) on delete cascade,
  department    text,                                    -- 'Front Desk','Finance','Management'
  employee_id   text        unique,                      -- internal staff ID
  permissions   jsonb       not null default '{
    "manage_bookings": true,
    "manage_rooms":    false,
    "manage_guests":   false,
    "manage_finances": false,
    "view_reports":    true,
    "manage_admins":   false
  }'::jsonb,
  is_active     boolean     not null default true,
  created_by    uuid        references public.profiles(id) on delete set null,
  notes         text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

drop trigger if exists admins_updated_at on public.admins;
create trigger admins_updated_at
  before update on public.admins
  for each row execute procedure public.touch_updated_at();

-- =====================================================================
-- TABLE 3: ROOM CATEGORIES
-- Relationship: room_categories 1──* rooms
-- =====================================================================
create table if not exists public.room_categories (
  id           uuid        primary key default uuid_generate_v4(),
  name         text        not null unique,              -- 'Standard','Deluxe','Suite'
  slug         text        not null unique,              -- 'standard','deluxe','suite'
  description  text,
  base_price   numeric(10,2) not null check (base_price > 0),
  max_adults   int         not null default 2 check (max_adults >= 1),
  max_children int         not null default 1 check (max_children >= 0),
  amenities    text[]      not null default '{}',        -- shared amenities for this tier
  sort_order   int         not null default 0,
  is_active    boolean     not null default true,
  created_at   timestamptz not null default now()
);

-- =====================================================================
-- TABLE 4: ROOMS
-- Relationship: rooms *──1 room_categories
-- =====================================================================
create table if not exists public.rooms (
  id              uuid            primary key default uuid_generate_v4(),
  category_id     uuid            references public.room_categories(id) on delete set null,
  room_number     text            not null unique,        -- '101','G-02','Suite-A'
  name            text            not null,               -- 'Campus View Deluxe'
  floor           int,
  description     text,

  -- Capacity (can override category defaults)
  max_adults      int             not null default 2 check (max_adults >= 1),
  max_children    int             not null default 1 check (max_children >= 0),

  -- Pricing
  price_per_night  numeric(10,2)  not null check (price_per_night > 0),
  weekend_premium  numeric(5,4)   not null default 0     -- e.g. 0.10 = 10% extra on Fri/Sat
                   check (weekend_premium >= 0 and weekend_premium < 1),

  -- Features
  amenities       text[]          not null default '{}',
  room_size_sqft  int,
  bed_type        text,                                   -- 'King','Twin','Double'
  view_type       text,                                   -- 'Campus','Garden','Courtyard'

  -- State
  status          room_status_type not null default 'available',
  is_featured     boolean         not null default false,
  is_active       boolean         not null default true,
  sort_order      int             not null default 0,

  created_at      timestamptz     not null default now(),
  updated_at      timestamptz     not null default now()
);

drop trigger if exists rooms_updated_at on public.rooms;
create trigger rooms_updated_at
  before update on public.rooms
  for each row execute procedure public.touch_updated_at();

-- =====================================================================
-- TABLE 5: ROOM IMAGES  (replaces rooms.images JSONB)
-- Relationship: room_images *──1 rooms
-- =====================================================================
create table if not exists public.room_images (
  id          uuid        primary key default uuid_generate_v4(),
  room_id     uuid        not null references public.rooms(id) on delete cascade,
  url         text        not null,
  alt_text    text,
  caption     text,
  position    int         not null default 0,             -- display order (0 = first)
  is_primary  boolean     not null default false,          -- cover/thumbnail image
  created_at  timestamptz not null default now()
);

-- Enforce only one primary image per room
create unique index if not exists idx_room_images_one_primary
  on public.room_images (room_id)
  where (is_primary = true);

-- =====================================================================
-- TABLE 6: ROOM AVAILABILITY  (admin-managed blocks)
-- Relationship: room_availability *──1 rooms
-- Covers a date range during which a room cannot be booked.
-- =====================================================================
create table if not exists public.room_availability (
  id          uuid        primary key default uuid_generate_v4(),
  room_id     uuid        not null references public.rooms(id) on delete cascade,
  start_date  date        not null,
  end_date    date        not null,                        -- exclusive (like check-out)
  block_type  block_type  not null default 'admin',
  reason      text,
  created_by  uuid        references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now(),

  constraint chk_availability_dates check (end_date > start_date)
);

-- =====================================================================
-- TABLE 7: BOOKINGS  (core transaction table)
-- Relationship: bookings *──1 profiles (guest)
--               bookings *──1 rooms
-- =====================================================================
create table if not exists public.bookings (
  id              uuid            primary key default uuid_generate_v4(),
  booking_ref     text            unique,                  -- AABHA-2024-0001

  -- Parties
  guest_id        uuid            references public.profiles(id) on delete set null,
  room_id         uuid            not null references public.rooms(id) on delete restrict,

  -- Dates
  check_in        date            not null,
  check_out       date            not null,
  constraint chk_booking_dates check (check_out > check_in),

  -- Computed duration (stored, not virtual — avoids repeated calculation)
  total_nights    int             generated always as (check_out - check_in) stored,

  -- Occupancy
  num_adults      int             not null default 1 check (num_adults >= 1),
  num_children    int             not null default 0 check (num_children >= 0),

  -- Pricing snapshot (locked at booking time — not affected by later price changes)
  price_per_night numeric(10,2)   not null,
  subtotal        numeric(10,2)   not null,                -- price × nights
  discount_code   text,
  discount_amount numeric(10,2)   not null default 0,
  gst_rate        numeric(5,4)    not null default 0.12,   -- 12% (6% CGST + 6% SGST)
  gst_amount      numeric(10,2)   not null,
  total_amount    numeric(10,2)   not null,                -- subtotal - discount + gst

  -- Guest snapshot (copy at booking time — guest may edit profile later)
  guest_name      text            not null,
  guest_email     text            not null,
  guest_phone     text,
  id_type         id_doc_type,
  id_number       text,
  purpose_of_visit text,
  special_requests text,

  -- Lifecycle
  status          booking_status  not null default 'pending',
  payment_status  payment_status  not null default 'created',
  cancelled_at    timestamptz,
  cancellation_reason text,

  -- Staff
  admin_notes     text,
  confirmed_by    uuid            references public.profiles(id) on delete set null,
  confirmed_at    timestamptz,

  created_at      timestamptz     not null default now(),
  updated_at      timestamptz     not null default now()
);

-- ── Booking reference trigger ────────────────────────────────
create or replace function public.generate_booking_ref()
returns trigger
language plpgsql
as $$
begin
  if new.booking_ref is null then
    new.booking_ref :=
      'AABHA-' || to_char(now(), 'YYYY') || '-' ||
      lpad(nextval('booking_seq')::text, 4, '0');
  end if;
  return new;
end;
$$;

drop trigger if exists set_booking_ref on public.bookings;
create trigger set_booking_ref
  before insert on public.bookings
  for each row execute procedure public.generate_booking_ref();

-- ── Cancel timestamp trigger ─────────────────────────────────
create or replace function public.stamp_cancellation()
returns trigger
language plpgsql
as $$
begin
  if new.status in ('cancelled','rejected') and old.status not in ('cancelled','rejected') then
    new.cancelled_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists bookings_cancel_stamp on public.bookings;
create trigger bookings_cancel_stamp
  before update on public.bookings
  for each row execute procedure public.stamp_cancellation();

drop trigger if exists bookings_updated_at on public.bookings;
create trigger bookings_updated_at
  before update on public.bookings
  for each row execute procedure public.touch_updated_at();

-- ── EXCLUSION CONSTRAINT — database-level overlap prevention ──
-- This is the ultimate safety net: even if the API has a bug,
-- the database itself will reject a double-booking with a
-- clear constraint violation error.
alter table public.bookings
  drop constraint if exists no_overlapping_bookings;
alter table public.bookings
  add constraint no_overlapping_bookings
  exclude using gist (
    room_id with =,
    daterange(check_in, check_out, '[)') with &&
  )
  where (status not in ('cancelled','rejected','no_show'));

-- =====================================================================
-- TABLE 8: GUEST DETAILS  (extended check-in form, one per booking)
-- Relationship: guest_details 1──1 bookings
-- =====================================================================
create table if not exists public.guest_details (
  id                  uuid        primary key default uuid_generate_v4(),
  booking_id          uuid        not null unique references public.bookings(id) on delete cascade,

  -- Primary guest (mirrors booking snapshot + extras)
  guest_name          text        not null,
  guest_email         text        not null,
  guest_phone         text,
  id_type             id_doc_type not null,
  id_number           text        not null,
  id_verified         boolean     not null default false,
  id_verified_by      uuid        references public.profiles(id) on delete set null,
  id_verified_at      timestamptz,

  -- Travel info
  purpose_of_visit    text,
  arriving_from       text,                               -- city or country
  nationality         text        not null default 'Indian',
  special_requests    text,

  -- Emergency contact
  emergency_name      text,
  emergency_phone     text,
  emergency_relation  text,                               -- 'Spouse','Parent','Colleague'

  -- Additional guests (JSON array of {name, age, id_type?, id_number?})
  additional_guests   jsonb       not null default '[]',

  -- Physical check-in/out timestamps (actual times vs scheduled dates)
  actual_check_in_at  timestamptz,
  actual_check_out_at timestamptz,
  checked_in_by       uuid        references public.profiles(id) on delete set null,
  checked_out_by      uuid        references public.profiles(id) on delete set null,

  -- Internal
  notes               text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

drop trigger if exists guest_details_updated_at on public.guest_details;
create trigger guest_details_updated_at
  before update on public.guest_details
  for each row execute procedure public.touch_updated_at();

-- =====================================================================
-- TABLE 9: PAYMENTS
-- Relationship: payments *──1 bookings
-- One booking can have multiple payment attempts; only one reaches 'paid'
-- =====================================================================
create table if not exists public.payments (
  id                    uuid          primary key default uuid_generate_v4(),
  booking_id            uuid          not null references public.bookings(id) on delete cascade,

  -- Razorpay identifiers
  razorpay_order_id     text          unique,
  razorpay_payment_id   text          unique,
  razorpay_signature    text,

  -- Amount
  amount                numeric(10,2) not null check (amount > 0),
  currency              text          not null default 'INR',

  -- State
  status                payment_status not null default 'created',
  payment_method        text,                              -- 'card','upi','netbanking','wallet'
  payment_method_detail text,                              -- 'HDFC Debit','PhonePe UPI' etc.

  -- Success
  paid_at               timestamptz,

  -- Refund
  refund_id             text          unique,
  refund_amount         numeric(10,2),
  refunded_at           timestamptz,

  -- Failure
  error_code            text,
  error_description     text,

  -- Raw gateway response (for disputes / debugging)
  gateway_response      jsonb,

  created_at            timestamptz   not null default now(),
  updated_at            timestamptz   not null default now()
);

drop trigger if exists payments_updated_at on public.payments;
create trigger payments_updated_at
  before update on public.payments
  for each row execute procedure public.touch_updated_at();

-- =====================================================================
-- TABLE 10: REVIEWS
-- Relationship: reviews 1──1 bookings, reviews *──1 profiles
-- =====================================================================
create table if not exists public.reviews (
  id           uuid        primary key default uuid_generate_v4(),
  booking_id   uuid        not null unique references public.bookings(id) on delete cascade,
  guest_id     uuid        not null references public.profiles(id) on delete cascade,

  -- Ratings (1–5)
  rating_overall    int    not null check (rating_overall between 1 and 5),
  rating_cleanliness int            check (rating_cleanliness between 1 and 5),
  rating_staff       int            check (rating_staff between 1 and 5),
  rating_facilities  int            check (rating_facilities between 1 and 5),
  rating_value       int            check (rating_value between 1 and 5),

  -- Content
  title        text,
  review_text  text,
  stay_month   date,                                      -- month of stay (for display)

  -- Moderation
  is_published  boolean    not null default false,
  published_at  timestamptz,
  admin_reply   text,
  replied_at    timestamptz,

  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

drop trigger if exists reviews_updated_at on public.reviews;
create trigger reviews_updated_at
  before update on public.reviews
  for each row execute procedure public.touch_updated_at();

-- =====================================================================
-- TABLE 11: CONTACT MESSAGES
-- Relationship: standalone (no FK — can be from unauthenticated visitors)
-- =====================================================================
create table if not exists public.contact_messages (
  id           uuid        primary key default uuid_generate_v4(),
  name         text        not null,
  email        text        not null,
  phone        text,
  subject      text,
  message      text        not null,
  is_read      boolean     not null default false,
  read_by      uuid        references public.profiles(id) on delete set null,
  read_at      timestamptz,
  replied_at   timestamptz,
  reply_note   text,
  created_at   timestamptz not null default now()
);

-- =====================================================================
-- TABLE 12: AUDIT LOGS  (immutable event trail)
-- Relationship: audit_logs *──1 profiles (actor)
-- =====================================================================
create table if not exists public.audit_logs (
  id          bigint      primary key default nextval('audit_log_seq'),
  actor_id    uuid        references public.profiles(id) on delete set null,
  actor_role  text,
  action      text        not null,                       -- 'booking.confirmed','room.updated' etc.
  table_name  text,
  record_id   uuid,
  old_data    jsonb,
  new_data    jsonb,
  ip_address  inet,
  user_agent  text,
  created_at  timestamptz not null default now()
);

-- Audit log trigger generator
create or replace function public.create_audit_log()
returns trigger
language plpgsql
security definer
as $$
declare
  v_actor_id   uuid;
  v_actor_role text;
begin
  v_actor_id   := auth.uid();

  begin
    select role::text into v_actor_role
    from public.profiles where id = v_actor_id;
  exception when others then
    v_actor_role := 'system';
  end;

  insert into public.audit_logs (actor_id, actor_role, action, table_name, record_id, old_data, new_data)
  values (
    v_actor_id,
    v_actor_role,
    lower(TG_OP),
    TG_TABLE_NAME,
    case TG_OP when 'DELETE' then OLD.id else NEW.id end,
    case TG_OP when 'INSERT' then null else to_jsonb(OLD) end,
    case TG_OP when 'DELETE' then null else to_jsonb(NEW) end
  );

  return null;
end;
$$;

-- Attach audit trigger to bookings and payments (high-value tables)
drop trigger if exists audit_bookings on public.bookings;
create trigger audit_bookings
  after insert or update or delete on public.bookings
  for each row execute procedure public.create_audit_log();

drop trigger if exists audit_payments on public.payments;
create trigger audit_payments
  after insert or update or delete on public.payments
  for each row execute procedure public.create_audit_log();

-- ═════════════════════════════════════════════════════════════
-- INDEXES — optimized for the most common query patterns
-- ═════════════════════════════════════════════════════════════

-- profiles
create index if not exists idx_profiles_role
  on public.profiles (role)
  where role in ('admin','super_admin','staff');          -- partial: only staff rows

create index if not exists idx_profiles_email
  on public.profiles (email);

-- rooms
create index if not exists idx_rooms_category
  on public.rooms (category_id);

create index if not exists idx_rooms_status_active
  on public.rooms (status, is_active)
  where (is_active = true);                               -- partial: active only

create index if not exists idx_rooms_featured
  on public.rooms (is_featured)
  where (is_featured = true and is_active = true);

-- room_images
create index if not exists idx_room_images_room
  on public.room_images (room_id, position);

-- room_availability
create index if not exists idx_room_avail_room_dates
  on public.room_availability using gist (
    room_id,
    daterange(start_date, end_date, '[)')
  );

-- bookings (most critical — hit on every availability check)
create index if not exists idx_bookings_room_dates
  on public.bookings using gist (
    room_id,
    daterange(check_in, check_out, '[)')
  );

create index if not exists idx_bookings_guest
  on public.bookings (guest_id);

create index if not exists idx_bookings_status
  on public.bookings (status)
  where status in ('pending','confirmed','checked_in');   -- partial: active only

create index if not exists idx_bookings_check_in
  on public.bookings (check_in);

create index if not exists idx_bookings_check_out
  on public.bookings (check_out);

create index if not exists idx_bookings_ref
  on public.bookings (booking_ref);

create index if not exists idx_bookings_created
  on public.bookings (created_at desc);

-- guest_details
create index if not exists idx_guest_details_booking
  on public.guest_details (booking_id);

-- payments
create index if not exists idx_payments_booking
  on public.payments (booking_id);

create index if not exists idx_payments_status
  on public.payments (status);

create index if not exists idx_payments_order
  on public.payments (razorpay_order_id)
  where razorpay_order_id is not null;

-- reviews
create index if not exists idx_reviews_guest
  on public.reviews (guest_id);

create index if not exists idx_reviews_published
  on public.reviews (is_published, created_at desc)
  where is_published = true;

-- audit_logs
create index if not exists idx_audit_actor
  on public.audit_logs (actor_id, created_at desc);

create index if not exists idx_audit_table_record
  on public.audit_logs (table_name, record_id);

-- ═════════════════════════════════════════════════════════════
-- ROW-LEVEL SECURITY
-- ═════════════════════════════════════════════════════════════
alter table public.profiles          enable row level security;
alter table public.admins            enable row level security;
alter table public.room_categories   enable row level security;
alter table public.rooms             enable row level security;
alter table public.room_images       enable row level security;
alter table public.room_availability enable row level security;
alter table public.bookings          enable row level security;
alter table public.guest_details     enable row level security;
alter table public.payments          enable row level security;
alter table public.reviews           enable row level security;
alter table public.contact_messages  enable row level security;
alter table public.audit_logs        enable row level security;

-- ── PROFILES ──────────────────────────────────────────────────
create policy "profiles: own read"
  on public.profiles for select
  using (auth.uid() = id or is_admin());

create policy "profiles: own update"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    -- Guests cannot escalate their own role
    and (role = 'guest' or is_admin())
  );

create policy "profiles: admins manage all"
  on public.profiles for all
  using (is_admin());

-- ── ADMINS ────────────────────────────────────────────────────
create policy "admins: admins read"
  on public.admins for select
  using (is_admin());

create policy "admins: super_admin write"
  on public.admins for insert
  with check (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'super_admin')
  );

create policy "admins: super_admin update"
  on public.admins for update
  using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'super_admin')
  );

-- ── ROOM CATEGORIES (public read) ─────────────────────────────
create policy "room_categories: public read"
  on public.room_categories for select
  using (is_active = true);

create policy "room_categories: admins write"
  on public.room_categories for all
  using (is_admin());

-- ── ROOMS ─────────────────────────────────────────────────────
create policy "rooms: public read active"
  on public.rooms for select
  using (is_active = true and status = 'available');

create policy "rooms: admins full"
  on public.rooms for all
  using (is_admin());

-- ── ROOM IMAGES (public read) ─────────────────────────────────
create policy "room_images: public read"
  on public.room_images for select
  using (
    exists (
      select 1 from public.rooms
      where id = room_id and is_active = true
    )
  );

create policy "room_images: admins write"
  on public.room_images for all
  using (is_admin());

-- ── ROOM AVAILABILITY ─────────────────────────────────────────
-- Guests only need to know IF a room is available, not WHY it is blocked.
-- The is_room_available() function is used for that. The table itself is admin-only.
create policy "room_availability: admins only"
  on public.room_availability for all
  using (is_admin());

-- ── BOOKINGS ──────────────────────────────────────────────────
create policy "bookings: guest read own"
  on public.bookings for select
  using (auth.uid() = guest_id or is_admin());

create policy "bookings: authenticated insert"
  on public.bookings for insert
  with check (
    auth.uid() = guest_id
    and auth.uid() is not null
  );

create policy "bookings: guest limited update"
  on public.bookings for update
  using (auth.uid() = guest_id)
  with check (
    -- Guests can only cancel; admins handle everything else
    auth.uid() = guest_id
    and status in ('pending','confirmed')
    -- Can only set status to 'cancelled'
    -- (Full enforcement happens in the API route)
  );

create policy "bookings: admins full"
  on public.bookings for all
  using (is_admin());

-- ── GUEST DETAILS ─────────────────────────────────────────────
create policy "guest_details: owner read"
  on public.guest_details for select
  using (
    booking_id in (select id from public.bookings where guest_id = auth.uid())
    or is_admin()
  );

create policy "guest_details: owner insert"
  on public.guest_details for insert
  with check (
    booking_id in (select id from public.bookings where guest_id = auth.uid())
  );

create policy "guest_details: admins update"
  on public.guest_details for update
  using (is_admin());

-- ── PAYMENTS ──────────────────────────────────────────────────
create policy "payments: owner read"
  on public.payments for select
  using (
    booking_id in (select id from public.bookings where guest_id = auth.uid())
    or is_admin()
  );

-- Guests never write payments — only the service role (API routes) does
create policy "payments: admins write"
  on public.payments for all
  using (is_admin());

-- ── REVIEWS ───────────────────────────────────────────────────
create policy "reviews: public read published"
  on public.reviews for select
  using (is_published = true or auth.uid() = guest_id or is_admin());

create policy "reviews: owner insert"
  on public.reviews for insert
  with check (
    auth.uid() = guest_id
    -- Only allow reviews for completed bookings
    and booking_id in (
      select id from public.bookings
      where guest_id = auth.uid() and status = 'checked_out'
    )
  );

create policy "reviews: owner update draft"
  on public.reviews for update
  using (auth.uid() = guest_id and is_published = false);

create policy "reviews: admins moderate"
  on public.reviews for all
  using (is_admin());

-- ── CONTACT MESSAGES ──────────────────────────────────────────
create policy "contact_messages: public insert"
  on public.contact_messages for insert
  with check (true);                                      -- anyone can send a message

create policy "contact_messages: admins read and manage"
  on public.contact_messages for all
  using (is_admin());

-- ── AUDIT LOGS (read-only for admins, immutable) ──────────────
create policy "audit_logs: admins read"
  on public.audit_logs for select
  using (is_admin());

-- No INSERT/UPDATE/DELETE policies — service role only via triggers

-- ═════════════════════════════════════════════════════════════
-- FUNCTIONS
-- ═════════════════════════════════════════════════════════════

-- ── Check room availability ───────────────────────────────────
-- Returns TRUE if room is free for the given dates.
-- Checks BOTH active bookings AND admin availability blocks.
-- Called atomically inside the booking creation transaction.
create or replace function public.is_room_available(
  p_room_id            uuid,
  p_check_in           date,
  p_check_out          date,
  p_exclude_booking_id uuid default null
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  -- No conflicting booking
  select not exists (
    select 1 from public.bookings
    where room_id = p_room_id
      and status not in ('cancelled','rejected','no_show')
      and id is distinct from p_exclude_booking_id
      and check_in  < p_check_out   -- overlap formula: A.start < B.end
      and check_out > p_check_in    --                   A.end   > B.start
  )
  -- No admin availability block
  and not exists (
    select 1 from public.room_availability
    where room_id = p_room_id
      and start_date < p_check_out
      and end_date   > p_check_in
  )
  -- Room itself must be active and available
  and exists (
    select 1 from public.rooms
    where id = p_room_id
      and is_active = true
      and status = 'available'
  );
$$;

-- ── Dashboard statistics (admin) ─────────────────────────────
create or replace function public.get_dashboard_stats()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today date := current_date;
  v_stats jsonb;
begin
  select jsonb_build_object(
    'total_revenue',       coalesce((select sum(amount) from payments where status = 'paid'), 0),
    'total_bookings',      (select count(*) from bookings),
    'pending_bookings',    (select count(*) from bookings where status = 'pending'),
    'confirmed_bookings',  (select count(*) from bookings where status = 'confirmed'),
    'checked_in_today',    (select count(*) from bookings where check_in = v_today and status = 'confirmed'),
    'checked_out_today',   (select count(*) from bookings where check_out = v_today and status = 'checked_in'),
    'occupied_rooms',      (
      select count(distinct room_id) from bookings
      where status in ('confirmed','checked_in')
        and check_in <= v_today and check_out > v_today
    ),
    'total_active_rooms',  (select count(*) from rooms where is_active = true and status = 'available'),
    'avg_rating',          (select round(avg(rating_overall)::numeric, 1) from reviews where is_published = true)
  ) into v_stats;
  return v_stats;
end;
$$;

-- ── Monthly revenue (last N months) ──────────────────────────
create or replace function public.get_monthly_revenue(p_months int default 6)
returns table(month text, revenue numeric)
language sql
security definer
set search_path = public
as $$
  select
    to_char(date_trunc('month', paid_at), 'Mon YYYY') as month,
    coalesce(sum(amount), 0)                           as revenue
  from public.payments
  where status = 'paid'
    and paid_at >= date_trunc('month', now()) - make_interval(months => p_months - 1)
  group by date_trunc('month', paid_at)
  order by date_trunc('month', paid_at);
$$;

-- ═════════════════════════════════════════════════════════════
-- VIEWS
-- ═════════════════════════════════════════════════════════════

-- Full booking details (for admin and guest use)
create or replace view public.booking_details as
select
  b.id,
  b.booking_ref,
  b.guest_id,
  b.room_id,
  b.check_in,
  b.check_out,
  b.total_nights,
  b.num_adults,
  b.num_children,
  b.price_per_night,
  b.subtotal,
  b.gst_amount,
  b.total_amount,
  b.guest_name,
  b.guest_email,
  b.guest_phone,
  b.status,
  b.payment_status,
  b.special_requests,
  b.admin_notes,
  b.created_at,

  -- Room
  r.room_number,
  r.name           as room_name,
  r.floor,
  r.bed_type,

  -- Category
  rc.name          as category_name,

  -- Guest profile
  p.full_name      as profile_name,
  p.phone          as profile_phone,

  -- Payment
  py.razorpay_payment_id,
  py.payment_method,
  py.paid_at,

  -- Primary room image
  (select url from public.room_images
   where room_id = r.id and is_primary = true
   limit 1)        as room_image_url

from public.bookings b
left join public.rooms          r  on r.id  = b.room_id
left join public.room_categories rc on rc.id = r.category_id
left join public.profiles        p  on p.id  = b.guest_id
left join public.payments        py on py.booking_id = b.id and py.status = 'paid';

-- Room availability calendar (all rooms, date range)
create or replace view public.room_occupancy as
select
  b.room_id,
  r.room_number,
  r.name as room_name,
  b.check_in,
  b.check_out,
  b.booking_ref,
  b.guest_name,
  b.status
from public.bookings b
join public.rooms r on r.id = b.room_id
where b.status not in ('cancelled','rejected','no_show');

-- ═════════════════════════════════════════════════════════════
-- SEED DATA
-- ═════════════════════════════════════════════════════════════

-- Room categories
insert into public.room_categories (name, slug, description, base_price, max_adults, max_children, amenities, sort_order)
values
  (
    'Standard',
    'standard',
    'Comfortable and well-appointed room with all essential amenities. Ideal for solo travellers and couples visiting BHU.',
    2500,
    2,
    1,
    array['AC','Wi-Fi','TV','Hot Water','24h Reception'],
    1
  ),
  (
    'Deluxe',
    'deluxe',
    'Spacious room with premium furnishings, campus view, and enhanced amenities. Perfect for families and extended stays.',
    4000,
    2,
    2,
    array['AC','Wi-Fi','Smart TV','Hot Water','Mini Fridge','Room Service','Balcony','24h Reception'],
    2
  ),
  (
    'Suite',
    'suite',
    'Executive suite with separate sitting area, premium décor, and panoramic campus views. The finest accommodation at BHU.',
    6500,
    3,
    2,
    array['AC','Wi-Fi','Smart TV','Hot Water','Mini Bar','Room Service','Balcony','Bathtub','Safe','Breakfast Included','24h Reception','Airport Transfer'],
    3
  )
on conflict (name) do nothing;

-- Sample rooms (seeded against category UUIDs via subquery)
insert into public.rooms (category_id, room_number, name, floor, description, max_adults, max_children, price_per_night, amenities, bed_type, view_type, is_featured, is_active)
select
  rc.id,
  r.room_number,
  r.name,
  r.floor,
  r.description,
  r.max_adults,
  r.max_children,
  r.price_per_night,
  r.amenities,
  r.bed_type,
  r.view_type,
  r.is_featured,
  true
from (values
  ('Standard', '101', 'Tranquil Standard Room',        1, 'Peaceful ground-floor room with garden view. Quiet and comfortable.',            2, 1, 2500::numeric, array['AC','Wi-Fi','TV','Hot Water'],                           'Double',  'Garden',    false),
  ('Standard', '102', 'Classic Standard Room',         1, 'Classic single-bed room with courtyard-facing window.',                          2, 1, 2500::numeric, array['AC','Wi-Fi','TV','Hot Water'],                           'Single',  'Courtyard', false),
  ('Standard', '201', 'Standard Comfort Room',         2, 'Upper-floor standard room with excellent natural light.',                         2, 1, 2700::numeric, array['AC','Wi-Fi','TV','Hot Water'],                           'Double',  'Courtyard', false),
  ('Deluxe',   '202', 'Campus View Deluxe',            2, 'Wake up to sweeping views of the BHU campus. Elegantly furnished.',              2, 2, 4000::numeric, array['AC','Wi-Fi','Smart TV','Hot Water','Mini Fridge'],       'King',    'Campus',    true ),
  ('Deluxe',   '203', 'Garden Deluxe',                 2, 'Overlooks the lush guest house garden. Perfect for nature lovers.',              2, 2, 4000::numeric, array['AC','Wi-Fi','Smart TV','Hot Water','Mini Fridge','Balcony'], 'Queen', 'Garden',    false),
  ('Deluxe',   '301', 'Deluxe Premium',                3, 'Top-floor deluxe with panoramic city and campus views.',                         2, 2, 4500::numeric, array['AC','Wi-Fi','Smart TV','Hot Water','Mini Fridge','Balcony'], 'King', 'Campus',    true ),
  ('Suite',    'S01', 'The Ganga Suite',               3, 'Our most prestigious suite. Spacious living room, premium bed, and bathtub.',     3, 2, 6500::numeric, array['AC','Wi-Fi','Smart TV','Hot Water','Mini Bar','Bathtub','Safe'], 'King', 'Campus', true ),
  ('Suite',    'S02', 'Executive Suite',               3, 'Corporate-ready suite with work desk, lounge area, and premium amenities.',       3, 2, 7000::numeric, array['AC','Wi-Fi','Smart TV','Hot Water','Mini Bar','Bathtub','Safe'], 'King', 'Campus', false)
) as r(category_name, room_number, name, floor, description, max_adults, max_children, price_per_night, amenities, bed_type, view_type, is_featured)
join public.room_categories rc on rc.name = r.category_name
on conflict (room_number) do nothing;

-- ═════════════════════════════════════════════════════════════
-- VERIFICATION QUERIES (run after applying schema)
-- ═════════════════════════════════════════════════════════════
-- select count(*) from public.room_categories;   -- should be 3
-- select count(*) from public.rooms;              -- should be 8
-- select is_room_available(id, current_date, current_date + 3) from rooms limit 1;
-- select * from get_dashboard_stats();
