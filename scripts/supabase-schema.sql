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

-- Family and individual guest assignment for the wedding invitation system.
-- Assumes public.guests.id is UUID and public.guests already exists.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'family_rep' check (role in ('admin', 'family_rep')),
  active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check
  check (role in ('admin', 'family_rep'));

create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  side text not null check (side in ('bride', 'groom', 'both')),
  created_at timestamptz not null default now(),
  unique (name, side)
);

create table if not exists public.family_members (
  family_id uuid not null references public.families(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (family_id, user_id)
);

-- A guest may be included in a family list and also assigned to one named rep.
create table if not exists public.family_guests (
  family_id uuid not null references public.families(id) on delete cascade,
  guest_id uuid not null references public.guests(id) on delete cascade,
  assigned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (family_id, guest_id)
);

create table if not exists public.guest_assignments (
  guest_id uuid primary key references public.guests(id) on delete cascade,
  assigned_to uuid not null references public.profiles(id) on delete cascade,
  assigned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.invitation_logs (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid not null references public.guests(id) on delete cascade,
  sent_by uuid not null references auth.users(id) on delete restrict,
  channel text not null check (channel in ('whatsapp', 'telegram', 'other')),
  action text not null default 'share_link' check (action in ('share_link')),
  created_at timestamptz not null default now()
);

create index if not exists family_members_user_id_idx on public.family_members(user_id);
create index if not exists family_guests_guest_id_idx on public.family_guests(guest_id);
create index if not exists guest_assignments_assigned_to_idx on public.guest_assignments(assigned_to);
create index if not exists invitation_logs_guest_id_idx on public.invitation_logs(guest_id);

-- Every newly invited Auth user starts inactive and cannot access guest data
-- until an admin explicitly activates and assigns them.
create or replace function public.handle_new_auth_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role, active)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.email),
    'family_rep',
    false
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
after insert on auth.users
for each row execute procedure public.handle_new_auth_user_profile();

create or replace function public.is_wedding_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin' and p.active = true
  );
$$;

create or replace function public.is_active_family_rep()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'family_rep' and p.active = true
  );
$$;

create or replace function public.can_access_wedding_guest(target_guest_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_wedding_admin() or (
    public.is_active_family_rep() and (
      exists (
        select 1 from public.guest_assignments ga
        where ga.guest_id = target_guest_id and ga.assigned_to = (select auth.uid())
      ) or exists (
        select 1 from public.family_guests fg
        join public.family_members fm on fm.family_id = fg.family_id
        where fg.guest_id = target_guest_id and fm.user_id = (select auth.uid())
      )
    )
  );
$$;

alter table public.profiles enable row level security;
alter table public.families enable row level security;
alter table public.family_members enable row level security;
alter table public.family_guests enable row level security;
alter table public.guest_assignments enable row level security;
alter table public.invitation_logs enable row level security;

-- Policies intentionally grant family reps read-only access to their own assignment
-- records. Mutations are performed by server routes after checking the admin role.
drop policy if exists profiles_read_self_or_admin on public.profiles;
create policy profiles_read_self_or_admin on public.profiles for select to authenticated
using (user_id = (select auth.uid()) or public.is_wedding_admin());

drop policy if exists families_read_member_or_admin on public.families;
create policy families_read_member_or_admin on public.families for select to authenticated
using (
  public.is_wedding_admin() or exists (
    select 1 from public.family_members fm
    where fm.family_id = families.id and fm.user_id = (select auth.uid())
  )
);

drop policy if exists family_members_read_self_or_admin on public.family_members;
create policy family_members_read_self_or_admin on public.family_members for select to authenticated
using (user_id = (select auth.uid()) or public.is_wedding_admin());

drop policy if exists family_guests_read_assigned_or_admin on public.family_guests;
create policy family_guests_read_assigned_or_admin on public.family_guests for select to authenticated
using (
  public.is_wedding_admin() or exists (
    select 1 from public.family_members fm
    where fm.family_id = family_guests.family_id and fm.user_id = (select auth.uid())
  )
);

drop policy if exists guest_assignments_read_assigned_or_admin on public.guest_assignments;
create policy guest_assignments_read_assigned_or_admin on public.guest_assignments for select to authenticated
using (assigned_to = (select auth.uid()) or public.is_wedding_admin());

drop policy if exists invitation_logs_read_own_or_admin on public.invitation_logs;
create policy invitation_logs_read_own_or_admin on public.invitation_logs for select to authenticated
using (sent_by = (select auth.uid()) or public.is_wedding_admin());

-- Guest roster visibility for authenticated users is assignment-scoped.
-- Review existing guests policies before deployment: permissive policies combine with OR.
alter table public.guests enable row level security;
drop policy if exists guests_read_assigned_family_scope on public.guests;
create policy guests_read_assigned_family_scope on public.guests for select to authenticated
using (public.can_access_wedding_guest(id));

-- No authenticated user can promote themselves or edit assignment tables directly.
-- Admin-only mutations are performed by server routes using the service-role client,
-- after the route independently verifies the caller's active admin profile.
