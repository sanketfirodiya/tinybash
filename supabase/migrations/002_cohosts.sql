-- Co-hosts: invite by email; access matches auth email or linked user_id.

create table public.event_cohosts (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  email text not null check (char_length(trim(email)) between 3 and 160),
  user_id uuid references auth.users (id) on delete set null,
  invited_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create unique index event_cohosts_event_email_idx
  on public.event_cohosts (event_id, lower(email));
create index event_cohosts_user_id_idx on public.event_cohosts (user_id);
create index event_cohosts_email_idx on public.event_cohosts (lower(email));

-- Treat co-hosts as hosts for RSVP / guest-list policies.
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
  )
  or exists (
    select 1 from public.event_cohosts c
    where c.event_id = p_event_id
      and (
        c.user_id = auth.uid()
        or (
          length(coalesce(auth.jwt() ->> 'email', '')) > 0
          and lower(c.email) = lower(auth.jwt() ->> 'email')
        )
      )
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
        public.is_event_host(e.id)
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

create or replace function public.is_event_primary_host(p_event_id uuid)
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

drop policy if exists "hosts manage own events" on public.events;

create policy "hosts insert events"
on public.events
for insert
to authenticated
with check (host_id = auth.uid());

create policy "managers select own events"
on public.events
for select
to authenticated
using (public.is_event_host(id));

create policy "managers update events"
on public.events
for update
to authenticated
using (public.is_event_host(id))
with check (public.is_event_host(id));

create policy "primary host delete events"
on public.events
for delete
to authenticated
using (host_id = auth.uid());

alter table public.event_cohosts enable row level security;

create policy "primary host manage cohosts"
on public.event_cohosts
for all
to authenticated
using (public.is_event_primary_host(event_id))
with check (public.is_event_primary_host(event_id));

create policy "cohosts read own invite"
on public.event_cohosts
for select
to authenticated
using (
  user_id = auth.uid()
  or (
    length(coalesce(auth.jwt() ->> 'email', '')) > 0
    and lower(email) = lower(auth.jwt() ->> 'email')
  )
);

create policy "cohosts claim invite"
on public.event_cohosts
for update
to authenticated
using (
  length(coalesce(auth.jwt() ->> 'email', '')) > 0
  and lower(email) = lower(auth.jwt() ->> 'email')
)
with check (
  user_id = auth.uid()
  and lower(email) = lower(auth.jwt() ->> 'email')
);

grant select, insert, update, delete on table public.event_cohosts to authenticated;
grant all on table public.event_cohosts to service_role;
grant execute on function public.is_event_primary_host(uuid) to authenticated;
