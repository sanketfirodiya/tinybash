import type { User } from "@supabase/supabase-js";
import type { Event } from "@/lib/database.types";
import type { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function isPrimaryHost(event: Pick<Event, "host_id">, userId: string) {
  return event.host_id === userId;
}

export async function isEventManager(
  supabase: Supabase,
  eventId: string,
  user: User,
): Promise<boolean> {
  const { data: event } = await supabase
    .from("events")
    .select("host_id")
    .eq("id", eventId)
    .maybeSingle();
  if (!event) return false;
  if (event.host_id === user.id) return true;

  const email = user.email ? normalizeEmail(user.email) : "";
  let query = supabase.from("event_cohosts").select("id").eq("event_id", eventId);
  if (email) {
    query = query.or(`user_id.eq.${user.id},email.eq.${email}`);
  } else {
    query = query.eq("user_id", user.id);
  }
  const { data } = await query.maybeSingle();
  return !!data;
}

export async function listManagedEventIds(
  supabase: Supabase,
  user: User,
): Promise<{ hostIds: string[]; cohostIds: string[] }> {
  const email = user.email ? normalizeEmail(user.email) : "";

  const [{ data: hosted }, { data: cohosted }] = await Promise.all([
    supabase.from("events").select("id").eq("host_id", user.id),
    email
      ? supabase
          .from("event_cohosts")
          .select("event_id")
          .or(`user_id.eq.${user.id},email.eq.${email}`)
      : supabase.from("event_cohosts").select("event_id").eq("user_id", user.id),
  ]);

  return {
    hostIds: (hosted ?? []).map((e) => e.id),
    cohostIds: (cohosted ?? []).map((c) => c.event_id),
  };
}
