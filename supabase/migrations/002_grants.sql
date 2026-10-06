-- Grants for API roles. Run this in the Supabase SQL editor if draft saves
-- return "permission denied for table events".

grant usage on schema public to anon, authenticated;

grant usage on type public.event_status to anon, authenticated;
grant usage on type public.guest_list_visibility to anon, authenticated;
grant usage on type public.artwork_status to anon, authenticated;
grant usage on type public.rsvp_response to anon, authenticated;

grant select, insert, update, delete on table public.events to authenticated;
grant select on table public.events to anon;

grant select, insert, update, delete on table public.rsvps to authenticated;
grant select, insert, update, delete on table public.rsvp_attendees to authenticated;

grant execute on function public.is_event_host(uuid) to authenticated;
grant execute on function public.has_rsvp_for_event(uuid) to authenticated;
grant execute on function public.can_view_guest_list(uuid) to authenticated;
