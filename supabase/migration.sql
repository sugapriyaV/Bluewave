-- ADDITIVE ONLY: creates new tables/policies if missing. Drops, deletes and resets nothing. Review before running.
create table if not exists villas(id uuid primary key default gen_random_uuid(),slug text unique not null,name text not null,type text not null default 'villa',location text,price int not null default 0,guests int default 1,beds int default 1,baths int default 1,pool boolean default false,cover text,gallery text[] default '{}',video text,description text,amenities text[] default '{}',active boolean default true,created_at timestamptz default now());
create table if not exists hero_banners(id uuid primary key default gen_random_uuid(),title text,subtitle text,image text,sort int default 0,active boolean default true);
create table if not exists stories(id uuid primary key default gen_random_uuid(),title text,thumbnail text,video text,sort int default 0,active boolean default true);
create table if not exists enquiries(id uuid primary key default gen_random_uuid(),villa text,guest_name text,check_in date,check_out date,guests int,status text default 'new',created_at timestamptz default now());
create table if not exists subscribers(id uuid primary key default gen_random_uuid(),email text unique not null,created_at timestamptz default now());
create table if not exists settings(key text primary key,value text);
do $$ declare t text; begin foreach t in array array['villas','hero_banners','stories','enquiries','subscribers','settings'] loop
 execute format('alter table %I enable row level security',t);
 if not exists(select 1 from pg_policies where tablename=t and policyname=t||'_admin') then execute format('create policy %I on %I for all to authenticated using(true) with check(true)',t||'_admin',t); end if;
 if t not in('enquiries','subscribers') and not exists(select 1 from pg_policies where tablename=t and policyname=t||'_read') then execute format('create policy %I on %I for select to anon using(true)',t||'_read',t); end if;
end loop;
 if not exists(select 1 from pg_policies where tablename='enquiries' and policyname='enquiries_insert') then create policy enquiries_insert on enquiries for insert to anon with check(true); end if;
if not exists(select 1 from pg_policies where tablename='subscribers' and policyname='subscribers_insert') then create policy subscribers_insert on subscribers for insert to anon with check(true); end if;
end $$;
insert into storage.buckets(id,name,public) values('media','media',true) on conflict do nothing;
create policy "media_read" on storage.objects for select using(bucket_id='media');
create policy "media_write" on storage.objects for all to authenticated using(bucket_id='media') with check(bucket_id='media');
