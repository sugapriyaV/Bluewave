-- =====================================================================
--  BLUE WAVES VILLAS - ONE-TIME DATABASE SETUP
--  Open Supabase > SQL Editor > New query, paste this whole file, press Run.
--  Safe to run more than once. It never deletes your data:
--  a table from an older/different layout is only RENAMED (name_old_...).
-- =====================================================================

-- 1) Retire tables whose columns do not match this website (rename only)
do $$
declare r record; n_found int; idd text;
begin
  for r in select * from (values
    ('villas',       array['slug','name','type','location','price','guests','beds','baths','pool','cover','gallery','video','description','amenities','active','created_at'], true),
    ('enquiries',    array['villa','guest_name','check_in','check_out','guests','status','created_at'], true),
    ('hero_banners', array['title','subtitle','image','sort','active'], true),
    ('stories',      array['title','thumbnail','video','sort','active'], true),
    ('subscribers',  array['email','created_at'], true),
    ('settings',     array['key','value'], false),
    ('visits',       array['path','created_at'], true)
  ) as t(tbl, need, needs_id) loop
    if exists (select 1 from information_schema.tables where table_schema='public' and table_name=r.tbl) then
      select count(*) into n_found from information_schema.columns
        where table_schema='public' and table_name=r.tbl and column_name = any(r.need);
      select column_default into idd from information_schema.columns
        where table_schema='public' and table_name=r.tbl and column_name='id';
      if n_found < array_length(r.need,1) or (r.needs_id and idd is null) then
        execute format('alter table public.%I rename to %I', r.tbl, r.tbl || '_old_' || to_char(now(),'YYMMDDHH24MISS'));
      end if;
    end if;
  end loop;
end $$;

-- 2) Tables
create table if not exists public.villas(
  id uuid not null default gen_random_uuid(), constraint villas_pk primary key (id),
  slug text not null, name text not null, type text not null default 'villa', location text,
  price int not null default 0, weekend_price int, guests int default 1, beds int default 1, baths int default 1,
  pool boolean default false, cover text, gallery text[] default '{}', video text,
  short_description text, description text, amenities text[] default '{}', map_url text,
  active boolean default true, created_at timestamptz default now());
create table if not exists public.hero_banners(id uuid not null default gen_random_uuid(), constraint hero_banners_pk primary key (id),
  title text, subtitle text, image text, sort int default 0, active boolean default true);
create table if not exists public.stories(id uuid not null default gen_random_uuid(), constraint stories_pk primary key (id),
  title text, thumbnail text, video text, sort int default 0, active boolean default true);
create table if not exists public.enquiries(id uuid not null default gen_random_uuid(), constraint enquiries_pk primary key (id),
  villa text, guest_name text, phone text, check_in date, check_out date, guests int, status text default 'new', created_at timestamptz default now());
create table if not exists public.subscribers(id uuid not null default gen_random_uuid(), constraint subscribers_pk primary key (id),
  email text not null, created_at timestamptz default now());
create table if not exists public.settings(key text not null, constraint settings_pk primary key (key), value text);
create table if not exists public.visits(id uuid not null default gen_random_uuid(), constraint visits_pk primary key (id),
  path text, created_at timestamptz default now());

-- columns added in later versions (for tables created by an earlier setup)
alter table public.villas add column if not exists weekend_price int;
alter table public.villas add column if not exists short_description text;
alter table public.villas add column if not exists map_url text;
alter table public.enquiries add column if not exists phone text;
-- Star rating shown on villa / room cards (optional)
alter table public.villas add column if not exists rating numeric(2,1);
-- "Every Stay Has a Story" video cards on the home page
create table if not exists public.story_videos(id uuid not null default gen_random_uuid(), constraint story_videos_pk primary key (id),
  title text, thumbnail text, video text, sort int default 1, active boolean default true, created_at timestamptz default now());
-- Rooms: each room belongs to a villa and can be booked on its own (24 hr or 12 hr stay)
create table if not exists public.rooms(
  id uuid not null default gen_random_uuid(), constraint rooms_pk primary key (id),
  villa_slug text not null, slug text not null, name text not null,
  price int not null default 0, weekend_price int, price_12h int,
  guests int default 2, beds int default 1, baths int default 1, ac boolean default true,
  cover text, gallery text[] default '{}', short_description text, description text, amenities text[] default '{}',
  active boolean default true, created_at timestamptz default now());
alter table public.rooms add column if not exists rating numeric(2,1);
create unique index if not exists rooms_slug_uq on public.rooms(slug);
create index if not exists rooms_villa_idx on public.rooms(villa_slug);
create index if not exists visits_created_idx on public.visits(created_at);
do $$ begin
  create unique index if not exists villas_slug_uq on public.villas(slug);
  create unique index if not exists subscribers_email_uq on public.subscribers(email);
exception when others then null; end $$;

-- booking columns (the "Book now" button on a villa page saves a booking into the enquiries table)
alter table public.enquiries add column if not exists villa_slug text;
alter table public.enquiries add column if not exists group_type text;
alter table public.enquiries add column if not exists kids boolean;
alter table public.enquiries add column if not exists nights int;
alter table public.enquiries add column if not exists amount int;
alter table public.enquiries add column if not exists is_booking boolean not null default false;
alter table public.enquiries add column if not exists payment_id text;
alter table public.enquiries add column if not exists order_id text;
alter table public.enquiries add column if not exists paid_amount int;
alter table public.enquiries add column if not exists room_slug text;
alter table public.enquiries add column if not exists room_name text;
alter table public.enquiries add column if not exists stay_hours int;
create unique index if not exists enquiries_payment_uidx on public.enquiries(payment_id) where payment_id is not null;
create index if not exists enquiries_booking_idx on public.enquiries(villa_slug, check_in, check_out) where is_booking;

-- 3) Row level security: the public site can read villas/banners/settings and send enquiries;
--    only a signed-in admin can change anything.
do $$
declare t text;
begin
  foreach t in array array['villas','rooms','hero_banners','stories','story_videos','enquiries','subscribers','settings','visits'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t||'_admin', t);
    execute format('create policy %I on public.%I for all to authenticated using (true) with check (true)', t||'_admin', t);
    execute format('drop policy if exists %I on public.%I', t||'_read', t);
    if t in ('villas','rooms','hero_banners','stories','story_videos','settings') then
      execute format('create policy %I on public.%I for select to anon using (true)', t||'_read', t);
    end if;
    if t in ('enquiries','subscribers','visits') then
      execute format('drop policy if exists %I on public.%I', t||'_insert', t);
      execute format('create policy %I on public.%I for insert to anon with check (true)', t||'_insert', t);
    end if;
  end loop;
end $$;

-- 4) Storage bucket for every photo and video uploaded from the admin
insert into storage.buckets (id, name, public) values ('media','media',true)
  on conflict (id) do update set public = true;
drop policy if exists media_read on storage.objects;
create policy media_read on storage.objects for select using (bucket_id = 'media');
drop policy if exists media_write on storage.objects;
create policy media_write on storage.objects for all to authenticated
  using (bucket_id = 'media') with check (bucket_id = 'media');

-- 5) Six starter villas with online placeholder photos (replace them from Admin > Villas any time).
--    Map pins are approximate: paste each villa's exact Google Maps embed code in the admin.
create or replace function public._img(id text) returns text language sql immutable as
$f$ select 'https://images.unsplash.com/' || id || '?auto=format&fit=crop&w=1400&q=80' $f$;

insert into public.villas (slug,name,type,location,price,weekend_price,guests,beds,baths,pool,cover,gallery,short_description,description,amenities,map_url,active)
select v.slug,v.name,'villa',v.location,v.price,v.wprice,v.guests,v.beds,v.baths,true,v.gallery[1],v.gallery,v.short,v.long,v.amenities,v.map,true
from (values
 ('saha-villa','Saha Villa','Muttukadu, ECR',12000,16000,12,4,4,
  array[_img('photo-1613490493576-7fde63acd811'),_img('photo-1540541338287-41700207dee6'),_img('photo-1582268611958-ebfd161ef9cf'),_img('photo-1618221195710-dd6b41faaea6'),_img('photo-1499793983690-e29da59ef1c2')],
  'Four-bedroom private pool villa in Muttukadu, a short walk from the beach.',
  'Saha Villa is a bright, spacious beach-side villa in Muttukadu on ECR. It has four air-conditioned bedrooms, a large living and dining hall, a private swimming pool and an open lawn with BBQ space. Ideal for family weekends, birthdays and small functions, with a caretaker and cook on request.',
  array['Swimming Pool','BBQ Facilities','Free Wi-Fi','Air Conditioning','Television (TV)','Fully equipped kitchen','Caretaker & cook','Parking','Carrom Board','Chess','Outdoor Play Area','Comfortable Seating'],
  '12.8109, 80.2432'),
 ('cinderella-beach-house','Cinderella Beach House','Mahabalipuram',15000,20000,14,5,5,
  array[_img('photo-1499793983690-e29da59ef1c2'),_img('photo-1520250497591-112f2f40a3f4'),_img('photo-1566073771259-6a8506099945'),_img('photo-1582268611958-ebfd161ef9cf'),_img('photo-1571896349842-33c89424de2d')],
  'Five-bedroom beach house with pool and sea breeze, close to Mahabalipuram.',
  'Cinderella Beach House offers five comfortable bedrooms, a pool deck, a sunny terrace and a games room, just minutes from the Mahabalipuram shore temples and beach. Perfect for larger families and friend groups who want space, privacy and easy access to the sea.',
  array['Swimming Pool','Sea view','Terrace','Free Wi-Fi','Air Conditioning','Television (TV)','Fully equipped kitchen','Parking','Power backup','Badminton','Board Games','Playing Cards','Kids'' Toys','Comfortable Seating'],
  '12.6208, 80.1927'),
 ('reddy-villa','Reddy Villa','Kovalam, ECR',9500,13000,8,3,3,
  array[_img('photo-1582268611958-ebfd161ef9cf'),_img('photo-1613490493576-7fde63acd811'),_img('photo-1618221195710-dd6b41faaea6'),_img('photo-1540541338287-41700207dee6')],
  'Cosy three-bedroom pool villa in Kovalam for small groups and families.',
  'Reddy Villa is a quiet three-bedroom villa in Kovalam with a private pool, a shaded garden and a relaxed living area. A good fit for couples, small families and friends who want a calm weekend by the sea without the crowd.',
  array['Swimming Pool','Garden','Free Wi-Fi','Air Conditioning','Television (TV)','Fully equipped kitchen','Parking','Hot water','Carrom Board','Chess','Comfortable Seating'],
  '12.7900, 80.2530'),
 ('boutique-villa','Boutique Villa','Injambakkam, ECR',11000,15000,10,4,4,
  array[_img('photo-1520250497591-112f2f40a3f4'),_img('photo-1499793983690-e29da59ef1c2'),_img('photo-1571896349842-33c89424de2d'),_img('photo-1613490493576-7fde63acd811'),_img('photo-1618221195710-dd6b41faaea6')],
  'Stylish four-bedroom boutique villa with pool in Injambakkam, near Chennai.',
  'Boutique Villa blends modern interiors with a private pool and a landscaped lawn in Injambakkam, the closest ECR stay to the city. Four bedrooms, a stocked kitchen and a lounge area make it easy to host birthdays, photo shoots and corporate get-togethers.',
  array['Swimming Pool','BBQ Facilities','Garden','Free Wi-Fi','Air Conditioning','Television (TV)','Fully equipped kitchen','Parking','Power backup','Music system','Board Games','Outdoor Play Area','Comfortable Seating'],
  '12.9190, 80.2560'),
 ('ishaa-sea-villa','Ishaa Sea Villa','Uthandi, ECR',13500,18500,12,4,4,
  array[_img('photo-1540541338287-41700207dee6'),_img('photo-1566073771259-6a8506099945'),_img('photo-1582268611958-ebfd161ef9cf'),_img('photo-1499793983690-e29da59ef1c2'),_img('photo-1520250497591-112f2f40a3f4')],
  'Sea-facing four-bedroom villa with pool and terrace in Uthandi.',
  'Ishaa Sea Villa sits close to the water in Uthandi with sea views from the terrace, a private pool and spacious bedrooms. Enjoy sunrise coffee on the deck, evening bonfires and games with the family, with a caretaker available through your stay.',
  array['Swimming Pool','Sea view','Terrace','Bonfire','Free Wi-Fi','Air Conditioning','Television (TV)','Fully equipped kitchen','Caretaker & cook','Parking','Cricket Bat & Ball','Badminton','Carrom Board','Comfortable Seating'],
  '12.8630, 80.2495'),
 ('amrith-palace','Amrith Palace','Mahabalipuram',18000,24000,16,6,6,
  array[_img('photo-1566073771259-6a8506099945'),_img('photo-1613490493576-7fde63acd811'),_img('photo-1520250497591-112f2f40a3f4'),_img('photo-1540541338287-41700207dee6'),_img('photo-1582268611958-ebfd161ef9cf'),_img('photo-1499793983690-e29da59ef1c2')],
  'Six-bedroom luxury villa for big groups and celebrations in Mahabalipuram.',
  'Amrith Palace is our largest stay: six bedrooms, a grand hall, a big pool, a lift and a lawn that easily hosts functions and reunions. With a full kitchen, power backup and dedicated caretaker, it suits wedding events, corporate retreats and multi-family holidays.',
  array['Swimming Pool','BBQ Facilities','Garden','Terrace','Lift','Free Wi-Fi','Air Conditioning','Television (TV)','Fully equipped kitchen','Caretaker & cook','Power backup','Parking','Outdoor Play Area','Kids'' Toys','Indoor Play Activities','Board Games','Comfortable Seating'],
  '12.6208, 80.1927')
) as v(slug,name,location,price,wprice,guests,beds,baths,gallery,short,long,amenities,map)
where not exists (select 1 from public.villas x where x.slug = v.slug);

drop function if exists public._img(text);

-- 6) Bookings: no double booking + server-side amount ---------------------------------------------
-- A booking blocks its nights (check-in night up to, but not including, the check-out day) for that villa.
-- Status "closed" (cancelled) or deleting the row frees the dates again.
create or replace function public.bookings_guard() returns trigger
language plpgsql security definer set search_path = public as $f$
declare v record; r record; d date; total int := 0;
begin
  -- Visitors can only send enquiries. Only the owner (signed in to admin) can block dates.
  if coalesce(auth.role(),'') not in ('authenticated','service_role') then new.is_booking := false; new.status := 'new'; end if;
  if not coalesce(new.is_booking, false) then return new; end if;
  if new.villa_slug is null or new.check_in is null or new.check_out is null then raise exception 'invalid_booking'; end if;
  if new.guest_name is null or new.guest_name !~ '^[A-Za-z ]{2,80}$' then raise exception 'invalid_name'; end if;
  if new.phone is null or new.phone !~ '^[6-9][0-9]{9}$' then raise exception 'invalid_phone'; end if;
  if new.check_in < current_date - 1 or new.check_out <= new.check_in or new.check_out - new.check_in > 30 then raise exception 'invalid_dates'; end if;
  if new.group_type is null or new.group_type not in ('family','friends') then raise exception 'invalid_booking'; end if;
  if new.group_type = 'friends' then new.kids := null; elsif new.kids is null then raise exception 'invalid_booking'; end if;

  perform pg_advisory_xact_lock(hashtext('booking:' || new.villa_slug));
  -- A whole-villa booking blocks every room, and a room booking blocks the whole villa (but not the other rooms).
  if exists (select 1 from public.enquiries e
             where e.is_booking and e.villa_slug = new.villa_slug and coalesce(e.status,'new') <> 'closed'
               and e.check_in < new.check_out and e.check_out > new.check_in
               and (new.room_slug is null or e.room_slug is null or e.room_slug = new.room_slug)) then
    raise exception 'not_available';
  end if;

  select price, weekend_price, name into v from public.villas where slug = new.villa_slug;
  if not found then raise exception 'unknown_villa'; end if;

  if new.room_slug is null then
    new.stay_hours := null; new.room_name := null;
    -- Friday and Saturday nights use the weekend price (when one is set), other nights the weekday price
    for d in select g::date from generate_series(new.check_in::timestamp, (new.check_out - 1)::timestamp, interval '1 day') g loop
      total := total + case when extract(dow from d) in (5,6) and coalesce(v.weekend_price,0) > 0 then v.weekend_price else v.price end;
    end loop;
    new.villa := v.name;
  else
    select * into r from public.rooms where slug = new.room_slug and villa_slug = new.villa_slug and active;
    if not found then raise exception 'unknown_room'; end if;
    new.room_name := r.name; new.villa := v.name || ' - ' || r.name;
    if coalesce(new.stay_hours,24) = 12 then
      if coalesce(r.price_12h,0) <= 0 or new.check_out - new.check_in <> 1 then raise exception 'invalid_stay'; end if;
      new.stay_hours := 12; total := r.price_12h;
    else
      new.stay_hours := 24;
      for d in select g::date from generate_series(new.check_in::timestamp, (new.check_out - 1)::timestamp, interval '1 day') g loop
        total := total + case when extract(dow from d) in (5,6) and coalesce(r.weekend_price,0) > 0 then r.weekend_price else r.price end;
      end loop;
    end if;
  end if;
  new.nights := new.check_out - new.check_in; new.amount := total;
  -- Only the payment server (service role) may mark a booking as paid. Anyone else always gets status 'new' and no payment id.
  if coalesce(auth.role(),'') = 'service_role' and new.payment_id is not null then new.status := 'confirmed'; new.paid_amount := total;
  else new.status := 'new'; new.payment_id := null; new.order_id := null; new.paid_amount := null; end if;
  return new;
end $f$;

drop trigger if exists bookings_guard_trg on public.enquiries;
create trigger bookings_guard_trg before insert on public.enquiries
  for each row execute function public.bookings_guard();

-- The public site may only learn WHICH DATES are taken, never who booked.
drop function if exists public.booked_ranges(text);
create or replace function public.booked_ranges(p_slug text default null)
returns table (villa_slug text, room_slug text, check_in date, check_out date)
language sql stable security definer set search_path = public as $f$
  select e.villa_slug, e.room_slug, e.check_in, e.check_out from public.enquiries e
  where e.is_booking and coalesce(e.status,'new') <> 'closed' and e.check_out >= current_date - 1
    and (p_slug is null or e.villa_slug = p_slug)
$f$;
grant execute on function public.booked_ranges(text) to anon, authenticated;

-- Done. Reload the admin page.
