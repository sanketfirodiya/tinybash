-- Policy contract smoke tests for TinyBash (pgTAP)
-- Requires: create extension pgtap; then `supabase test db` or psql -f

begin;
select plan(9);

select has_table('public', 'events');
select has_table('public', 'rsvps');
select has_table('public', 'rsvp_attendees');

select has_function('public', 'is_event_host', array['uuid']);
select has_function('public', 'has_rsvp_for_event', array['uuid']);
select has_function('public', 'can_view_guest_list', array['uuid']);

select ok(
  (select relrowsecurity from pg_class where oid = 'public.events'::regclass),
  'events has RLS enabled'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.rsvps'::regclass),
  'rsvps has RLS enabled'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.rsvp_attendees'::regclass),
  'rsvp_attendees has RLS enabled'
);

select * from finish();
rollback;
