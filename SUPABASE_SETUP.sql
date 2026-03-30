-- Run this entire file in your Supabase SQL editor (Dashboard > SQL Editor)

-- 1. Submissions table
create table if not exists submissions (
  id                  uuid primary key default gen_random_uuid(),
  created_at          timestamptz default now(),
  name                text not null,
  email               text not null,
  phone               text not null,
  window_count        int not null default 0,
  door_count          int not null default 0,
  window_size         text,
  door_type           text,
  trim_preference     text,
  notes               text,
  interior_photo_url  text,
  exterior_photo_url  text,
  estimate_low        numeric,
  estimate_high       numeric,
  measurement_fee_paid boolean default false
);

-- 2. Enable RLS
alter table submissions enable row level security;

-- 3. Allow anonymous inserts (customers don't log in)
create policy "anon_insert" on submissions
  for insert to anon
  with check (true);

-- 4. Storage bucket — run AFTER creating the bucket in the dashboard
-- Dashboard > Storage > New bucket > Name: "customer-photos" > Public: ON
-- Then run this to allow anonymous uploads:
create policy "anon_upload_photos"
  on storage.objects for insert
  to anon
  with check (bucket_id = 'customer-photos');
