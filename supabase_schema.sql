-- Kestrel Security (Specter & Maxploit) Supabase Schema with profiles table updates
-- Run this script in your Supabase Project -> SQL Editor.

-- 1. Profiles Table with username, subscription_ids, transaction_ids, telegram_link, org, wallet_address, payment_screenshots, and restricted plain_password column
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  username text not null unique,
  subscription_ids text[] not null default '{}',
  transaction_ids text[] not null default '{}',
  wallet_address text[] not null default '{}',
  payment_screenshots text[] not null default '{}',
  telegram_link text,
  org text,
  plain_password text, -- Restricted column for backend service use only
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Revoke all column permissions on plain_password from anon and authenticated roles
revoke select (plain_password), insert (plain_password), update (plain_password) on public.profiles from anon, authenticated;

-- Grant column-level permissions on other profile columns
grant select, insert, update on public.profiles to authenticated;
grant select on public.profiles to anon;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 2. Subscriptions & Crypto Payment Verification Submissions
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  user_email text not null,
  product_id text not null check (product_id in ('specter', 'maxploit', 'suite')),
  product_name text not null,
  plan_id text not null,
  plan_name text not null,
  billing_cycle text not null check (billing_cycle in ('monthly', 'annual')),
  amount_usdt numeric(10, 2) not null check (amount_usdt > 0),
  network text not null default 'TRC20',
  wallet_address_paid_to text not null,
  tx_id text,
  sender_address text,
  screenshot_path text,
  screenshot_name text,
  status text not null default 'pending_verification'
    check (status in ('pending_verification', 'active', 'rejected', 'expired')),
  license_key text,
  submitted_at timestamptz not null default now(),
  verification_deadline timestamptz not null default (now() + interval '30 minutes'),
  reviewed_at timestamptz,
  admin_notes text,
  constraint at_least_one_proof check (
    coalesce(nullif(trim(tx_id), ''), nullif(trim(sender_address), ''), nullif(trim(screenshot_path), '')) is not null
  )
);

alter table public.subscriptions enable row level security;

create policy "Users can view own subscriptions"
  on public.subscriptions for select
  using (auth.uid() = user_id);

create policy "Users can submit pending subscriptions"
  on public.subscriptions for insert
  with check (
    auth.uid() = user_id
    and status = 'pending_verification'
    and license_key is null
  );

-- 3. Storage Bucket for Payment Proof Screenshots (payment_screenshots bucket configured in Supabase UI)
insert into storage.buckets (id, name, public)
values ('payment_screenshots', 'payment_screenshots', false)
on conflict (id) do nothing;

create policy "Authenticated users can upload payment screenshots"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'payment_screenshots'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can view own payment screenshots"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'payment_screenshots'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
