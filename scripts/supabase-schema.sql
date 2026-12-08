create extension if not exists pgcrypto;

create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  invite_code text not null unique,
  full_name_am text not null,
  full_name_en text not null,
  max_guests integer not null check (max_guests > 0),
  table_number text,
  rsvp_status text not null default 'pending'
    check (rsvp_status in ('pending', 'attending', 'declined')),
  attending_count integer not null default 0 check (attending_count >= 0),
  updated_at timestamptz not null default now(),
  checked_in boolean not null default false,
  checked_in_at timestamptz
);

create table if not exists public.blessings (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid references public.guests(id) on delete set null,
  author_name text not null,
  message text not null,
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.guests enable row level security;
alter table public.blessings enable row level security;
