-- AURU Database Schema (v2 — NID + Face Verification)
-- Run this in your Supabase project SQL Editor

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique,
  phone text unique,
  nid_number text unique,
  birth_certificate_number text unique,
  full_name text,
  role text check (role in ('student', 'super_admin', 'sub_admin')) default 'student',
  organization text,
  face_verified boolean default false,
  nid_photo_url text,
  face_verification_data jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Organizations
create table if not exists public.organizations (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  code text not null unique,
  type text check (type in ('super', 'sub')) not null,
  description text
);

-- 3. Document requests (4 types: transcript, driving_license, family_card, result)
create table if not exists public.document_requests (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  document_type text check (document_type in ('transcript', 'driving_license', 'family_card', 'result')) not null,
  organization_category text not null,
  status text check (status in ('pending', 'verified', 'rejected')) default 'pending',
  document_photo_binary text,
  face_photo_binary text,
  face_verified boolean default false,
  face_match_score float8,
  verification_code text,
  verified_by uuid references public.profiles(id),
  admin_notes text,
  cross_device_session_id text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  verified_at timestamp with time zone
);

-- 4. Face verification sessions (cross-device laptop → mobile)
create table if not exists public.face_verification_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  session_token text unique not null,
  device_type text check (device_type in ('laptop', 'mobile')) not null,
  status text check (status in ('initiated', 'captured', 'verified', 'failed', 'expired')) default 'initiated',
  face_photo_binary text,
  nid_photo_binary text,
  match_score float8,
  head_movement_completed boolean default false,
  movements jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  expires_at timestamp with time zone not null
);

-- 5. Seed organizations (CUSTOMIZE for your country/sector)
-- These are example government authorities. Replace with your local authorities.
insert into public.organizations (name, code, type, description) values
  ('Ministerial Administration', 'MIN', 'super', 'Top-level government authority'),
  ('Transport Authority', 'TRA', 'sub', 'National transport / driving license authority'),
  ('Registrar Office', 'REG', 'sub', 'University registrar - academic transcripts'),
  ('University Admin', 'UNI', 'sub', 'University administration - student records'),
  ('Utility Company A', 'UTL-A', 'sub', 'Regional utility provider - family cards / utility'),
  ('Utility Company B', 'UTL-B', 'sub', 'Regional utility provider - family cards / utility')
on conflict (code) do nothing;

-- 6. RLS policies
alter table public.profiles enable row level security;
alter table public.document_requests enable row level security;
alter table public.organizations enable row level security;
alter table public.face_verification_sessions enable row level security;

create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Admins can view all profiles" on public.profiles
  for select using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('super_admin', 'sub_admin'))
  );

create policy "Users can view own requests" on public.document_requests
  for select using (auth.uid() = user_id);
create policy "Admins can view all requests" on public.document_requests
  for select using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('super_admin', 'sub_admin'))
  );
create policy "Users can insert own requests" on public.document_requests
  for insert with check (auth.uid() = user_id);
create policy "Admins can update requests" on public.document_requests
  for update using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('super_admin', 'sub_admin'))
  );

create policy "Users can manage own face sessions" on public.face_verification_sessions
  for all using (auth.uid() = user_id);
create policy "Admins can view face sessions" on public.face_verification_sessions
  for select using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('super_admin', 'sub_admin'))
  );

create policy "Organizations are publicly readable" on public.organizations
  for select using (true);
