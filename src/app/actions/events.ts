"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { nanoid } from "nanoid";
import { createClient } from "@/lib/supabase/server";
import { eventFormSchema, type EventFormValues } from "@/lib/validations";
import { localDateTimeToUtcIso } from "@/lib/datetime";
import { isEventManager } from "@/lib/host-access";

function formDataToObject(formData: FormData) {
  return Object.fromEntries(formData.entries());
}

function eventBounds(v: EventFormValues) {
  const startsAt = localDateTimeToUtcIso(v.event_date, v.start_time, v.timezone);
  const endsAt = v.end_time
    ? localDateTimeToUtcIso(v.event_date, v.end_time, v.timezone)
    : null;
  return { startsAt, endsAt };
}

async function requireHost() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

export async function createEvent(formData: FormData): Promise<ActionResult> {
  const parsed = eventFormSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid form" };
  }

  const { supabase, user } = await requireHost();
  const v = parsed.data;
  const { startsAt, endsAt } = eventBounds(v);

  const shareSlug = nanoid(12);
  const { data, error } = await supabase
    .from("events")
    .insert({
      host_id: user.id,
      title: v.title,
      description: v.description,
      theme: v.theme,
      child_name: v.child_name,
      child_age: v.child_age,
      starts_at: startsAt,
      ends_at: endsAt,
      timezone: v.timezone,
      venue_name: v.venue_name,
      venue_address: v.venue_address,
      guest_list_visibility: v.guest_list_visibility,
      status: "published",
      share_slug: shareSlug,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message ?? "Could not create event" };
  }

  revalidatePath("/dashboard");
  redirect(`/dashboard/events/${data.id}`);
}

export async function updateEvent(
  eventId: string,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = eventFormSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid form" };
  }

  const { supabase, user } = await requireHost();
  if (!(await isEventManager(supabase, eventId, user))) {
    return { ok: false, error: "You don’t have access to edit this invite" };
  }
  const v = parsed.data;
  const { startsAt, endsAt } = eventBounds(v);

  const { error } = await supabase
    .from("events")
    .update({
      title: v.title,
      description: v.description,
      theme: v.theme,
      child_name: v.child_name,
      child_age: v.child_age,
      starts_at: startsAt,
      ends_at: endsAt,
      timezone: v.timezone,
      venue_name: v.venue_name,
      venue_address: v.venue_address,
      guest_list_visibility: v.guest_list_visibility,
      status: "published",
    })
    .eq("id", eventId);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/events/${eventId}`);
  return { ok: true, id: eventId };
}

export async function deleteEvent(eventId: string): Promise<ActionResult> {
  const { supabase, user } = await requireHost();
  const { error } = await supabase
    .from("events")
    .delete()
    .eq("id", eventId)
    .eq("host_id", user.id);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
