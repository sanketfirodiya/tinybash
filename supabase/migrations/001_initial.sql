-- TinyBash schema

create extension if not exists "pgcrypto";

create type public.event_status as enum ('draft', 'published');
create type public.guest_list_visibility as enum ('host_only', 'verified_rsvp');
create type public.artwork_status as enum ('none', 'generating', 'ready', 'failed');
create type public.rsvp_response as enum ('yes', 'no');

create table public.events (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 120),
  description text not null default '' check (char_length(description) <= 2000),
  theme text not null default '' check (char_length(theme) <= 2000),
  child_name text not null check (char_length(trim(child_name)) between 1 and 80),
  child_age integer check (child_age is null or (child_age >= 0 and child_age <= 12)),
  starts_at timestamptz not null,
  ends_at timestamptz,
  timezone text not null default 'America/Los_Angeles',
  venue_name text not null default '' check (char_length(venue_name) <= 160),
  venue_address text not null default '' check (char_length(venue_address) <= 300),
  plus_ones_per_rsvp integer not null default 1 check (plus_ones_per_rsvp >= 0 and plus_ones_per_rsvp <= 10),
  guest_list_visibility public.guest_list_visibility not null default 'verified_rsvp',
  status public.event_status not null default 'published',
  share_slug text not null unique,
  artwork_status public.artwork_status not null default 'none',
  artwork_path text,
  artwork_generations integer not null default 0 check (artwork_generations >= 0 and artwork_generations <= 20),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or ends_at > starts_at)
);

create index events_host_id_idx on public.events (host_id);
create index events_share_slug_idx on public.events (share_slug);
create index events_status_idx on public.events (status);

create table public.rsvps (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid references auth.users (id) on delete cascade,
  email text check (email is null or char_length(trim(email)) between 3 and 160),
  manage_token text not null unique,
  parent_name text not null check (char_length(trim(parent_name)) between 1 and 80),
  child_name text not null check (char_length(trim(child_name)) between 1 and 80),
  party_size integer not null default 1 check (party_size between 1 and 6),
  response public.rsvp_response not null,
  note text not null default '' check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (event_id, user_id)
);

create index rsvps_event_id_idx on public.rsvps (event_id);
create index rsvps_user_id_idx on public.rsvps (user_id);
create unique index rsvps_event_email_idx on public.rsvps (event_id, lower(email))
  where email is not null;

create table public.rsvp_attendees (
  id uuid primary key default gen_random_uuid(),
  rsvp_id uuid not null references public.rsvps (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  created_at timestamptz not null default now()
);

create index rsvp_attendees_rsvp_id_idx on public.rsvp_attendees (rsvp_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger events_set_updated_at
before update on public.events
for each row execute function public.set_updated_at();

create trigger rsvps_set_updated_at
before update on public.rsvps
for each row execute function public.set_updated_at();

create or replace function public.is_event_host(p_event_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.events e
    where e.id = p_event_id and e.host_id = auth.uid()
  );
$$;

create or replace function public.has_rsvp_for_event(p_event_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.rsvps r
    where r.event_id = p_event_id and r.user_id = auth.uid()
  );
$$;

create or replace function public.can_view_guest_list(p_event_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.events e
    where e.id = p_event_id
      and (
        e.host_id = auth.uid()
        or (
          e.guest_list_visibility = 'verified_rsvp'
          and exists (
            select 1 from public.rsvps r
            where r.event_id = e.id and r.user_id = auth.uid()
          )
        )
      )
  );
$$;

alter table public.events enable row level security;
alter table public.rsvps enable row level security;
alter table public.rsvp_attendees enable row level security;

create policy "hosts manage own events"
on public.events
for all
to authenticated
using (host_id = auth.uid())
with check (host_id = auth.uid());

create policy "anyone can read published events"
on public.events
for select
to anon, authenticated
using (status = 'published');

create policy "users manage own rsvps"
on public.rsvps
for all
to authenticated
using (user_id = auth.uid())
with check (
  user_id = auth.uid()
  and exists (
    select 1 from public.events e
    where e.id = event_id and e.status = 'published'
  )
);

create policy "hosts read event rsvps"
on public.rsvps
for select
to authenticated
using (public.is_event_host(event_id));

create policy "verified guests read guest list rsvps"
on public.rsvps
for select
to authenticated
using (
  public.can_view_guest_list(event_id)
);

create policy "users manage own attendees"
on public.rsvp_attendees
for all
to authenticated
using (
  exists (
    select 1 from public.rsvps r
    where r.id = rsvp_id and r.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.rsvps r
    where r.id = rsvp_id and r.user_id = auth.uid()
  )
);

create policy "hosts and verified guests read attendees"
on public.rsvp_attendees
for select
to authenticated
using (
  exists (
    select 1 from public.rsvps r
    where r.id = rsvp_id and public.can_view_guest_list(r.event_id)
  )
);

insert into storage.buckets (id, name, public)
values ('event-artwork', 'event-artwork', false)
on conflict (id) do nothing;

create policy "hosts upload artwork"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'event-artwork'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "hosts update artwork"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'event-artwork'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'event-artwork'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "hosts read own artwork"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'event-artwork'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "hosts delete artwork"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'event-artwork'
  and (storage.foldername(name))[1] = auth.uid()::text
);

grant usage on schema public to anon, authenticated, service_role;
grant usage on type public.event_status to anon, authenticated, service_role;
grant usage on type public.guest_list_visibility to anon, authenticated, service_role;
grant usage on type public.artwork_status to anon, authenticated, service_role;
grant usage on type public.rsvp_response to anon, authenticated, service_role;

grant select, insert, update, delete on table public.events to authenticated;
grant select on table public.events to anon;
grant all on table public.events to service_role;

grant select, insert, update, delete on table public.rsvps to authenticated;
grant select, insert, update, delete on table public.rsvp_attendees to authenticated;
grant all on table public.rsvps to service_role;
grant all on table public.rsvp_attendees to service_role;

grant execute on function public.is_event_host(uuid) to authenticated;
grant execute on function public.has_rsvp_for_event(uuid) to authenticated;
grant execute on function public.can_view_guest_list(uuid) to authenticated;
