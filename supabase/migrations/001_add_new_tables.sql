-- ================================================================
-- Migration 001: Add new tables to existing schema
-- Run this if you already ran the original schema.sql and need
-- to add: admins, room_images, room_availability, guest_details,
--         reviews, audit_logs + new columns on existing tables
-- ================================================================

-- 1. New ENUM types (safe — only creates if missing)
do $$ begin
  create type user_role        as enum ('guest','staff','admin','super_admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type booking_status   as enum ('pending','confirmed','checked_in','checked_out','cancelled','rejected','no_show');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_status   as enum ('created','paid','failed','refunded','partially_refunded');
exception when duplicate_object then null; end $$;

do $$ begin
  create type id_doc_type      as enum ('aadhaar','passport','pan','voter_id','driving_license','employee_id','other');
exception when duplicate_object then null; end $$;

do $$ begin
  create type room_status_type as enum ('available','maintenance','renovation','inactive');
exception when duplicate_object then null; end $$;

do $$ begin
  create type block_type       as enum ('maintenance','cleaning','reserved','admin','seasonal_closure');
exception when duplicate_object then null; end $$;

-- 2. btree_gist for exclusion constraint
create extension if not exists btree_gist;

-- 3. is_admin() helper (idempotent)
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role in ('admin','super_admin')
  );
$$;

-- 4. New columns on profiles (safe — uses IF NOT EXISTS equivalent)
do $$
begin
  if not exists (select 1 from information_schema.columns where table_name='profiles' and column_name='avatar_url') then
    alter table public.profiles add column avatar_url text;
  end if;
  if not exists (select 1 from information_schema.columns where table_name='profiles' and column_name='is_verified') then
    alter table public.profiles add column is_verified boolean not null default false;
  end if;
  if not exists (select 1 from information_schema.columns where table_name='profiles' and column_name='is_blocked') then
    alter table public.profiles add column is_blocked boolean not null default false;
  end if;
end $$;

-- 5. New columns on rooms
do $$
begin
  if not exists (select 1 from information_schema.columns where table_name='rooms' and column_name='name') then
    alter table public.rooms add column name text not null default '';
  end if;
  if not exists (select 1 from information_schema.columns where table_name='rooms' and column_name='is_active') then
    alter table public.rooms add column is_active boolean not null default true;
  end if;
  if not exists (select 1 from information_schema.columns where table_name='rooms' and column_name='weekend_premium') then
    alter table public.rooms add column weekend_premium numeric(5,4) not null default 0;
  end if;
  if not exists (select 1 from information_schema.columns where table_name='rooms' and column_name='room_size_sqft') then
    alter table public.rooms add column room_size_sqft int;
  end if;
  if not exists (select 1 from information_schema.columns where table_name='rooms' and column_name='bed_type') then
    alter table public.rooms add column bed_type text;
  end if;
  if not exists (select 1 from information_schema.columns where table_name='rooms' and column_name='view_type') then
    alter table public.rooms add column view_type text;
  end if;
end $$;

-- 6. Add slug to room_categories
do $$
begin
  if not exists (select 1 from information_schema.columns where table_name='room_categories' and column_name='slug') then
    alter table public.room_categories add column slug text;
    update public.room_categories set slug = lower(replace(name, ' ', '-'));
    alter table public.room_categories alter column slug set not null;
    create unique index if not exists idx_room_categories_slug on public.room_categories(slug);
  end if;
end $$;

-- 7. New columns on bookings
do $$
begin
  if not exists (select 1 from information_schema.columns where table_name='bookings' and column_name='discount_code') then
    alter table public.bookings add column discount_code text;
  end if;
  if not exists (select 1 from information_schema.columns where table_name='bookings' and column_name='discount_amount') then
    alter table public.bookings add column discount_amount numeric(10,2) not null default 0;
  end if;
  if not exists (select 1 from information_schema.columns where table_name='bookings' and column_name='confirmed_by') then
    alter table public.bookings add column confirmed_by uuid references public.profiles(id) on delete set null;
  end if;
  if not exists (select 1 from information_schema.columns where table_name='bookings' and column_name='confirmed_at') then
    alter table public.bookings add column confirmed_at timestamptz;
  end if;
  if not exists (select 1 from information_schema.columns where table_name='bookings' and column_name='cancelled_at') then
    alter table public.bookings add column cancelled_at timestamptz;
  end if;
  if not exists (select 1 from information_schema.columns where table_name='bookings' and column_name='cancellation_reason') then
    alter table public.bookings add column cancellation_reason text;
  end if;
end $$;

-- 8. New columns on payments
do $$
begin
  if not exists (select 1 from information_schema.columns where table_name='payments' and column_name='payment_method_detail') then
    alter table public.payments add column payment_method_detail text;
  end if;
  if not exists (select 1 from information_schema.columns where table_name='payments' and column_name='refund_id') then
    alter table public.payments add column refund_id text unique;
  end if;
  if not exists (select 1 from information_schema.columns where table_name='payments' and column_name='refund_amount') then
    alter table public.payments add column refund_amount numeric(10,2);
  end if;
  if not exists (select 1 from information_schema.columns where table_name='payments' and column_name='refunded_at') then
    alter table public.payments add column refunded_at timestamptz;
  end if;
  if not exists (select 1 from information_schema.columns where table_name='payments' and column_name='error_code') then
    alter table public.payments add column error_code text;
  end if;
  if not exists (select 1 from information_schema.columns where table_name='payments' and column_name='error_description') then
    alter table public.payments add column error_description text;
  end if;
  if not exists (select 1 from information_schema.columns where table_name='payments' and column_name='gateway_response') then
    alter table public.payments add column gateway_response jsonb;
  end if;
  if not exists (select 1 from information_schema.columns where table_name='payments' and column_name='updated_at') then
    alter table public.payments add column updated_at timestamptz not null default now();
  end if;
end $$;

-- 9. NEW TABLE: admins
create table if not exists public.admins (
  id            uuid        primary key references public.profiles(id) on delete cascade,
  department    text,
  employee_id   text        unique,
  permissions   jsonb       not null default '{"manage_bookings":true,"manage_rooms":false,"manage_guests":false,"manage_finances":false,"view_reports":true,"manage_admins":false}'::jsonb,
  is_active     boolean     not null default true,
  created_by    uuid        references public.profiles(id) on delete set null,
  notes         text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- 10. NEW TABLE: room_images
create table if not exists public.room_images (
  id          uuid        primary key default uuid_generate_v4(),
  room_id     uuid        not null references public.rooms(id) on delete cascade,
  url         text        not null,
  alt_text    text,
  caption     text,
  position    int         not null default 0,
  is_primary  boolean     not null default false,
  created_at  timestamptz not null default now()
);

create unique index if not exists idx_room_images_one_primary
  on public.room_images (room_id) where (is_primary = true);

-- 11. NEW TABLE: room_availability (rename from availability_blocks)
-- Keep old table, create new with better structure
create table if not exists public.room_availability (
  id          uuid        primary key default uuid_generate_v4(),
  room_id     uuid        not null references public.rooms(id) on delete cascade,
  start_date  date        not null,
  end_date    date        not null,
  block_type  block_type  not null default 'admin',
  reason      text,
  created_by  uuid        references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now(),
  constraint chk_room_avail_dates check (end_date > start_date)
);

-- 12. NEW TABLE: guest_details
create table if not exists public.guest_details (
  id                  uuid        primary key default uuid_generate_v4(),
  booking_id          uuid        not null unique references public.bookings(id) on delete cascade,
  guest_name          text        not null,
  guest_email         text        not null,
  guest_phone         text,
  id_type             id_doc_type not null,
  id_number           text        not null,
  id_verified         boolean     not null default false,
  id_verified_by      uuid        references public.profiles(id) on delete set null,
  id_verified_at      timestamptz,
  purpose_of_visit    text,
  arriving_from       text,
  nationality         text        not null default 'Indian',
  special_requests    text,
  emergency_name      text,
  emergency_phone     text,
  emergency_relation  text,
  additional_guests   jsonb       not null default '[]',
  actual_check_in_at  timestamptz,
  actual_check_out_at timestamptz,
  checked_in_by       uuid        references public.profiles(id) on delete set null,
  checked_out_by      uuid        references public.profiles(id) on delete set null,
  notes               text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- 13. NEW TABLE: reviews
create table if not exists public.reviews (
  id                uuid        primary key default uuid_generate_v4(),
  booking_id        uuid        not null unique references public.bookings(id) on delete cascade,
  guest_id          uuid        not null references public.profiles(id) on delete cascade,
  rating_overall    int         not null check (rating_overall between 1 and 5),
  rating_cleanliness int                 check (rating_cleanliness between 1 and 5),
  rating_staff       int                 check (rating_staff between 1 and 5),
  rating_facilities  int                 check (rating_facilities between 1 and 5),
  rating_value       int                 check (rating_value between 1 and 5),
  title             text,
  review_text       text,
  stay_month        date,
  is_published      boolean     not null default false,
  published_at      timestamptz,
  admin_reply       text,
  replied_at        timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- 14. NEW TABLE: audit_logs
create sequence if not exists audit_log_seq start 1 increment 1;

create table if not exists public.audit_logs (
  id          bigint      primary key default nextval('audit_log_seq'),
  actor_id    uuid        references public.profiles(id) on delete set null,
  actor_role  text,
  action      text        not null,
  table_name  text,
  record_id   uuid,
  old_data    jsonb,
  new_data    jsonb,
  ip_address  inet,
  user_agent  text,
  created_at  timestamptz not null default now()
);

-- 15. Exclusion constraint on bookings (the ultimate overlap guard)
alter table public.bookings
  drop constraint if exists no_overlapping_bookings;
alter table public.bookings
  add constraint no_overlapping_bookings
  exclude using gist (
    room_id with =,
    daterange(check_in, check_out, '[)') with &&
  )
  where (status not in ('cancelled','rejected','no_show'));

-- 16. Enable RLS on new tables
alter table public.admins            enable row level security;
alter table public.room_images       enable row level security;
alter table public.room_availability enable row level security;
alter table public.guest_details     enable row level security;
alter table public.reviews           enable row level security;
alter table public.audit_logs        enable row level security;

-- 17. RLS policies for new tables (copy from full schema above)
create policy "admins: admins read" on public.admins for select using (is_admin());
create policy "room_images: public read" on public.room_images for select using (true);
create policy "room_images: admins write" on public.room_images for all using (is_admin());
create policy "room_availability: admins only" on public.room_availability for all using (is_admin());
create policy "guest_details: owner read" on public.guest_details for select
  using (booking_id in (select id from public.bookings where guest_id = auth.uid()) or is_admin());
create policy "guest_details: owner insert" on public.guest_details for insert
  with check (booking_id in (select id from public.bookings where guest_id = auth.uid()));
create policy "guest_details: admins update" on public.guest_details for update using (is_admin());
create policy "reviews: public read published" on public.reviews for select using (is_published = true or auth.uid() = guest_id or is_admin());
create policy "reviews: owner insert" on public.reviews for insert
  with check (auth.uid() = guest_id and booking_id in (select id from public.bookings where guest_id = auth.uid() and status = 'checked_out'));
create policy "reviews: admins moderate" on public.reviews for all using (is_admin());
create policy "audit_logs: admins read" on public.audit_logs for select using (is_admin());

-- Done
select 'Migration 001 applied successfully' as result;
