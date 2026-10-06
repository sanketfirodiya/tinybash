"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { rsvpFormSchema, MAX_ADDITIONAL_ATTENDEES } from "@/lib/validations";

export type RsvpActionResult = { ok: true } | { ok: false; error: string };

export async function submitRsvp(
  eventId: string,
  shareSlug: string,
  formData: FormData,
): Promise<RsvpActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Please verify your phone number first" };
  }

  const rawAttendees = formData.getAll("additional_attendees").filter((v) => {
    return typeof v === "string" && v.trim().length > 0;
  }) as string[];

  const parsed = rsvpFormSchema.safeParse({
    parent_name: formData.get("parent_name"),
    child_name: formData.get("child_name"),
    response: formData.get("response"),
    note: formData.get("note") ?? "",
    additional_attendees: rawAttendees,
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid RSVP" };
  }

  const { data: event } = await supabase
    .from("events")
    .select("id, status")
    .eq("id", eventId)
    .eq("status", "published")
    .single();

  if (!event) return { ok: false, error: "Event not found" };

  if (parsed.data.additional_attendees.length > MAX_ADDITIONAL_ATTENDEES) {
    return {
      ok: false,
      error: `You can list up to ${MAX_ADDITIONAL_ATTENDEES} additional guests`,
    };
  }

  const { data: existing } = await supabase
    .from("rsvps")
    .select("id")
    .eq("event_id", eventId)
    .eq("user_id", user.id)
    .maybeSingle();

  let rsvpId = existing?.id;

  if (rsvpId) {
    const { error } = await supabase
      .from("rsvps")
      .update({
        parent_name: parsed.data.parent_name,
        child_name: parsed.data.child_name,
        response: parsed.data.response,
        note: parsed.data.note,
      })
      .eq("id", rsvpId);

    if (error) return { ok: false, error: error.message };

    await supabase.from("rsvp_attendees").delete().eq("rsvp_id", rsvpId);
  } else {
    const { data, error } = await supabase
      .from("rsvps")
      .insert({
        event_id: eventId,
        user_id: user.id,
        parent_name: parsed.data.parent_name,
        child_name: parsed.data.child_name,
        response: parsed.data.response,
        note: parsed.data.note,
      })
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: error?.message ?? "Could not save RSVP" };
    }
    rsvpId = data.id;
  }

  if (parsed.data.additional_attendees.length > 0) {
    const { error } = await supabase.from("rsvp_attendees").insert(
      parsed.data.additional_attendees.map((name) => ({
        rsvp_id: rsvpId!,
        name,
      })),
    );
    if (error) return { ok: false, error: error.message };
  }

  revalidatePath(`/i/${shareSlug}`);
  return { ok: true };
}
