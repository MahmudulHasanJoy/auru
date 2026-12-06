-- AURU Database Schema
-- Run this in your Supabase project SQL Editor

-- 1. Enable Realtime (optional, for live updates)
-- alter table document_requests enable realtime;

-- 2. Profiles table (extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  full_name text,
  role text check (role in ('student', 'super_admin', 'sub_admin')) default 'student',
  organization text,
  n_id text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Organizations
create table if not exists public.organizations (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  code text not null unique,
  type text check (type in ('super', 'sub')) not null,
  description text
);

-- 4. Document requests
create table if not exists public.document_requests (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  document_type text not null,
  organization_category text not null,
  status text check (status in ('pending', 'verified', 'rejected')) default 'pending',
  binary_data text, -- XOR-encrypted binary string of the document photo
  verification_code text, -- e.g. "01100101"
  verified_by uuid references public.profiles(id),
  admin_notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  verified_at timestamp with time zone
);

-- 5. Seed organizations
insert into public.organizations (name, code, type, description) values
  ('Ministerial Administration', 'MIN', 'super', 'Top-level government authority'),
  ('BRTA', 'BRTA', 'sub', 'Bangladesh Road Transport Authority - driving licenses'),
  ('Registrar Office', 'REG', 'sub', 'University registrar - academic transcripts'),
  ('University Admin', 'UNI', 'sub', 'University administration - student ID cards'),
  ('DESCO', 'DESC', 'sub', 'Dhaka Electric Supply Company - utility cards'),
  ('DPDC', 'DPDC', 'sub', 'Dhaka Power Distribution Company - utility cards')
on conflict (code) do nothing;

-- 6. RLS policies
alter table public.profiles enable row level security;
alter table public.document_requests enable row level security;
alter table public.organizations enable row level security;

-- Profiles: users can read their own, admins can read all
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Admins can view all profiles" on public.profiles
  for select using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('super_admin', 'sub_admin'))
  );

-- Document requests: users can view their own, admins can view all
create policy "Users can view own requests" on public.document_requests
  for select using (auth.uid() = user_id);
create policy "Admins can view all requests" on public.document_requests
  for select using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('super_admin', 'sub_admin'))
  );

-- Users can insert their own requests
create policy "Users can insert own requests" on public.document_requests
  for insert with check (auth.uid() = user_id);

-- Admins can update requests (verify/reject)
create policy "Admins can update requests" on public.document_requests
  for update using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('super_admin', 'sub_admin'))
  );

-- Organizations: public read
create policy "Organizations are publicly readable" on public.organizations
  for select using (true);
