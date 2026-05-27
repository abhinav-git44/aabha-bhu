-- ================================================================
-- AABHA BHU Guest House — Sample Seed Data
-- Run AFTER schema.sql
-- Note: Booking/payment data uses fake UUIDs for guest_id;
--       in production these would be real auth.users IDs.
-- ================================================================

-- ─────────────────────────────────────────────────────────────
-- Room categories (idempotent)
-- ─────────────────────────────────────────────────────────────
insert into public.room_categories (name, slug, description, base_price, max_adults, max_children, amenities, sort_order)
values
  ('Standard','standard','Comfortable room with all essential amenities. Ideal for solo travellers and couples visiting BHU.',2500,2,1,array['AC','Wi-Fi','TV','Hot Water','24h Reception'],1),
  ('Deluxe',  'deluxe',  'Spacious room with premium furnishings and campus view. Perfect for families.',                   4000,2,2,array['AC','Wi-Fi','Smart TV','Hot Water','Mini Fridge','Room Service','Balcony','24h Reception'],2),
  ('Suite',   'suite',   'Executive suite with sitting area, premium décor, and panoramic campus views.',                  6500,3,2,array['AC','Wi-Fi','Smart TV','Hot Water','Mini Bar','Room Service','Balcony','Bathtub','Safe','Breakfast','24h Reception'],3)
on conflict (name) do nothing;

-- ─────────────────────────────────────────────────────────────
-- Rooms
-- ─────────────────────────────────────────────────────────────
insert into public.rooms (category_id, room_number, name, floor, description, max_adults, max_children, price_per_night, amenities, bed_type, view_type, is_featured, is_active, status)
select
  rc.id,
  r.rn,
  r.nm,
  r.fl,
  r.desc,
  r.ma,
  r.mc,
  r.ppn,
  r.am,
  r.bt,
  r.vt,
  r.feat,
  true,
  'available'
from (values
  ('Standard','101','Tranquil Standard Room',       1,'Peaceful ground-floor room with garden view.',             2,1,2500::numeric,array['AC','Wi-Fi','TV','Hot Water'],'Double','Garden',false),
  ('Standard','102','Classic Standard Room',        1,'Single-bed room with courtyard-facing window.',            2,1,2500::numeric,array['AC','Wi-Fi','TV','Hot Water'],'Single','Courtyard',false),
  ('Standard','201','Standard Comfort Room',        2,'Upper-floor room with excellent natural light.',           2,1,2700::numeric,array['AC','Wi-Fi','TV','Hot Water'],'Double','Courtyard',false),
  ('Standard','202','Standard Garden View',         2,'Quiet room overlooking the rear garden.',                  2,1,2700::numeric,array['AC','Wi-Fi','TV','Hot Water'],'Double','Garden',false),
  ('Deluxe',  '301','Campus View Deluxe',           3,'Sweeping views of BHU campus. Elegantly furnished.',       2,2,4000::numeric,array['AC','Wi-Fi','Smart TV','Hot Water','Mini Fridge'],'King','Campus',true),
  ('Deluxe',  '302','Garden Deluxe',                3,'Overlooks the lush guest house garden.',                   2,2,4000::numeric,array['AC','Wi-Fi','Smart TV','Hot Water','Mini Fridge','Balcony'],'Queen','Garden',false),
  ('Deluxe',  '303','Deluxe Premium',               3,'Top-floor deluxe with panoramic city and campus views.',   2,2,4500::numeric,array['AC','Wi-Fi','Smart TV','Hot Water','Mini Fridge','Balcony'],'King','Campus',true),
  ('Suite',   'S01','The Ganga Suite',              4,'Most prestigious suite. Bathtub, lounge, and balcony.',    3,2,6500::numeric,array['AC','Wi-Fi','Smart TV','Hot Water','Mini Bar','Bathtub','Safe'],'King','Campus',true),
  ('Suite',   'S02','Executive Suite',              4,'Corporate-ready suite with work desk and premium bar.',     3,2,7000::numeric,array['AC','Wi-Fi','Smart TV','Hot Water','Mini Bar','Bathtub','Safe'],'King','Campus',false)
) as r(cat, rn, nm, fl, desc, ma, mc, ppn, am, bt, vt, feat)
join public.room_categories rc on rc.name = r.cat
on conflict (room_number) do nothing;

-- ─────────────────────────────────────────────────────────────
-- Room images (Unsplash sample URLs)
-- ─────────────────────────────────────────────────────────────
insert into public.room_images (room_id, url, alt_text, position, is_primary)
select r.id,
  url,
  r.room_number || ' — ' || r.name,
  pos::int,
  pos = 0
from public.rooms r
cross join (values
  (0, 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800'),
  (1, 'https://images.unsplash.com/photo-1631049552057-403cdb8f0658?w=800'),
  (2, 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800')
) as imgs(pos, url)
on conflict do nothing;

-- ─────────────────────────────────────────────────────────────
-- Sample availability block (room 101 is under maintenance next week)
-- ─────────────────────────────────────────────────────────────
insert into public.room_availability (room_id, start_date, end_date, block_type, reason)
select id,
  current_date + 14,
  current_date + 16,
  'maintenance',
  'Annual AC servicing and room painting'
from public.rooms
where room_number = '101'
on conflict do nothing;

-- ─────────────────────────────────────────────────────────────
-- Sample bookings with guest_details + payments
-- Using gen_random_uuid() as placeholder guest IDs.
-- In production, replace these with real auth.user IDs.
-- ─────────────────────────────────────────────────────────────

-- Booking 1: Confirmed + paid, check-in tomorrow
do $$
declare
  v_room_id    uuid;
  v_booking_id uuid;
  v_guest_id   uuid := gen_random_uuid();  -- placeholder
begin
  select id into v_room_id from public.rooms where room_number = '301' limit 1;

  -- Insert a fake profile for demo purposes
  insert into public.profiles (id, full_name, email, phone, role, is_verified)
  values (v_guest_id, 'Dr. Priya Sharma', 'priya.sharma@bhu.ac.in', '9876543210', 'guest', true)
  on conflict do nothing;

  insert into public.bookings (
    guest_id, room_id, check_in, check_out,
    num_adults, num_children, price_per_night,
    subtotal, gst_amount, total_amount,
    guest_name, guest_email, guest_phone,
    id_type, id_number, purpose_of_visit,
    status, payment_status
  ) values (
    v_guest_id, v_room_id,
    current_date + 1, current_date + 4,
    2, 0, 4000,
    12000, 1440, 13440,
    'Dr. Priya Sharma', 'priya.sharma@bhu.ac.in', '9876543210',
    'aadhaar', '1234 5678 9012', 'Academic Conference',
    'confirmed', 'paid'
  )
  on conflict do nothing
  returning id into v_booking_id;

  if v_booking_id is not null then
    insert into public.payments (booking_id, razorpay_order_id, razorpay_payment_id, amount, status, payment_method, paid_at)
    values (v_booking_id, 'order_sample001', 'pay_sample001', 13440, 'paid', 'upi', now() - interval '2 hours');

    insert into public.guest_details (booking_id, guest_name, guest_email, guest_phone, id_type, id_number, id_verified, purpose_of_visit, arriving_from, nationality)
    values (v_booking_id, 'Dr. Priya Sharma', 'priya.sharma@bhu.ac.in', '9876543210', 'aadhaar', '1234 5678 9012', true, 'Academic Conference', 'New Delhi', 'Indian');
  end if;
end $$;

-- Booking 2: Pending (awaiting payment)
do $$
declare
  v_room_id    uuid;
  v_booking_id uuid;
  v_guest_id   uuid := gen_random_uuid();
begin
  select id into v_room_id from public.rooms where room_number = '202' limit 1;

  insert into public.profiles (id, full_name, email, phone, role)
  values (v_guest_id, 'Rahul Verma', 'rahul.verma@gmail.com', '8765432109', 'guest')
  on conflict do nothing;

  insert into public.bookings (
    guest_id, room_id, check_in, check_out,
    num_adults, num_children, price_per_night,
    subtotal, gst_amount, total_amount,
    guest_name, guest_email, guest_phone,
    id_type, id_number, purpose_of_visit,
    status, payment_status
  ) values (
    v_guest_id, v_room_id,
    current_date + 5, current_date + 8,
    2, 1, 2700,
    8100, 972, 9072,
    'Rahul Verma', 'rahul.verma@gmail.com', '8765432109',
    'driving_license', 'UP-14 2019 0012345', 'Family Visit',
    'pending', 'created'
  )
  on conflict do nothing
  returning id into v_booking_id;

  if v_booking_id is not null then
    insert into public.payments (booking_id, razorpay_order_id, amount, status)
    values (v_booking_id, 'order_sample002', 9072, 'created');
  end if;
end $$;

-- Booking 3: Checked-in right now
do $$
declare
  v_room_id    uuid;
  v_booking_id uuid;
  v_guest_id   uuid := gen_random_uuid();
begin
  select id into v_room_id from public.rooms where room_number = 'S01' limit 1;

  insert into public.profiles (id, full_name, email, phone, role)
  values (v_guest_id, 'Prof. Anil Tiwari', 'a.tiwari@iitbhu.ac.in', '7654321098', 'guest')
  on conflict do nothing;

  insert into public.bookings (
    guest_id, room_id, check_in, check_out,
    num_adults, num_children, price_per_night,
    subtotal, gst_amount, total_amount,
    guest_name, guest_email, guest_phone,
    id_type, id_number, purpose_of_visit,
    status, payment_status
  ) values (
    v_guest_id, v_room_id,
    current_date, current_date + 3,
    3, 0, 6500,
    19500, 2340, 21840,
    'Prof. Anil Tiwari', 'a.tiwari@iitbhu.ac.in', '7654321098',
    'employee_id', 'IITBHU-2018-045', 'Official University Visit',
    'checked_in', 'paid'
  )
  on conflict do nothing
  returning id into v_booking_id;

  if v_booking_id is not null then
    insert into public.payments (booking_id, razorpay_order_id, razorpay_payment_id, amount, status, payment_method, paid_at)
    values (v_booking_id, 'order_sample003', 'pay_sample003', 21840, 'paid', 'netbanking', now() - interval '1 day');

    insert into public.guest_details (booking_id, guest_name, guest_email, guest_phone, id_type, id_number, id_verified, purpose_of_visit, arriving_from, actual_check_in_at)
    values (v_booking_id, 'Prof. Anil Tiwari', 'a.tiwari@iitbhu.ac.in', '7654321098', 'employee_id', 'IITBHU-2018-045', true, 'Official University Visit', 'Kanpur', now() - interval '2 hours');
  end if;
end $$;

-- Booking 4: Completed + review
do $$
declare
  v_room_id    uuid;
  v_booking_id uuid;
  v_guest_id   uuid := gen_random_uuid();
begin
  select id into v_room_id from public.rooms where room_number = '102' limit 1;

  insert into public.profiles (id, full_name, email, phone, role)
  values (v_guest_id, 'Sunita Gupta', 'sunita.g@yahoo.com', '9543216780', 'guest')
  on conflict do nothing;

  insert into public.bookings (
    guest_id, room_id, check_in, check_out,
    num_adults, num_children, price_per_night,
    subtotal, gst_amount, total_amount,
    guest_name, guest_email, guest_phone,
    id_type, id_number, purpose_of_visit,
    status, payment_status
  ) values (
    v_guest_id, v_room_id,
    current_date - 10, current_date - 8,
    1, 0, 2500,
    5000, 600, 5600,
    'Sunita Gupta', 'sunita.g@yahoo.com', '9543216780',
    'aadhaar', '9876 5432 1098', 'Personal Visit',
    'checked_out', 'paid'
  )
  on conflict do nothing
  returning id into v_booking_id;

  if v_booking_id is not null then
    insert into public.payments (booking_id, razorpay_order_id, razorpay_payment_id, amount, status, payment_method, paid_at)
    values (v_booking_id, 'order_sample004', 'pay_sample004', 5600, 'paid', 'card', now() - interval '10 days');

    insert into public.reviews (booking_id, guest_id, rating_overall, rating_cleanliness, rating_staff, rating_facilities, rating_value, title, review_text, stay_month, is_published, published_at)
    values (v_booking_id, v_guest_id, 5, 5, 4, 4, 5, 'Excellent stay at BHU!', 'Very comfortable and clean room. Staff was helpful and courteous. Great value for money. Would recommend to all BHU visitors.', date_trunc('month', current_date - 10), true, now() - interval '8 days');
  end if;
end $$;

-- Contact message sample
insert into public.contact_messages (name, email, phone, subject, message)
values
  ('Rajesh Kumar', 'rajesh.k@gmail.com', '9812345678', 'Booking Inquiry', 'I would like to know if the Suite is available for 3 nights next month. Also, do you arrange local sightseeing?'),
  ('Dr. Meena Patel', 'meena.p@bhu.ac.in', NULL, 'Early Check-in Request', 'I have an early flight arriving at 7 AM. Is early check-in possible for my booking AABHA-2024-0001?')
on conflict do nothing;

-- ─────────────────────────────────────────────────────────────
-- Verification
-- ─────────────────────────────────────────────────────────────
select
  'room_categories' as tbl, count(*) from public.room_categories
union all select 'rooms',            count(*) from public.rooms
union all select 'room_images',      count(*) from public.room_images
union all select 'bookings',         count(*) from public.bookings
union all select 'guest_details',    count(*) from public.guest_details
union all select 'payments',         count(*) from public.payments
union all select 'reviews',          count(*) from public.reviews
union all select 'contact_messages', count(*) from public.contact_messages;
