"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { nanoid } from "nanoid";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { rsvpFormSchema } from "@/lib/validations";
import { rsvpCookieName, rsvpCookieOptions } from "@/lib/rsvp-cookie";
import { rsvpConfirmationEmail } from "@/lib/email/rsvp-confirmation";
import { sendEmail } from "@/lib/email/send";

export type RsvpActionResult =
  | { ok: true; emailSent: boolean; manageUrl: string }
  | { ok: false; error: string };

export async function submitRsvp(
  eventId: string,
  shareSlug: string,
  formData: FormData,
): Promise<RsvpActionResult> {
  const parsed = rsvpFormSchema.safeParse({
    email: formData.get("email"),
    name: formData.get("name"),
    response: formData.get("response"),
    note: formData.get("note") ?? "",
    party_size: formData.get("party_size"),
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid RSVP" };
  }

  const supabase = await createClient();
  const { data: event, error: eventError } = await supabase
    .from("events")
    .select(
      "id, title, description, child_name, starts_at, ends_at, timezone, venue_name, venue_address, status, share_slug",
    )
    .eq("id", eventId)
    .eq("share_slug", shareSlug)
    .eq("status", "published")
    .maybeSingle();

  if (eventError) return { ok: false, error: eventError.message };
  if (!event) return { ok: false, error: "Event not found" };

  const admin = createServiceClient();

  const cookieStore = await cookies();
  const presentedToken =
    String(formData.get("manage_token") ?? "").trim() ||
    cookieStore.get(rsvpCookieName(shareSlug))?.value ||
    "";

  let existing: { id: string; manage_token: string } | null = null;
  if (presentedToken) {
    const { data } = await admin
      .from("rsvps")
      .select("id, manage_token")
      .eq("event_id", eventId)
      .eq("manage_token", presentedToken)
      .maybeSingle();
    existing = data;
  }
  if (!existing) {
    const { data } = await admin
      .from("rsvps")
      .select("id, manage_token")
      .eq("event_id", eventId)
      .ilike("email", parsed.data.email)
      .maybeSingle();
    existing = data;
  }

  const manageToken = existing?.manage_token ?? nanoid(24);
  const name = parsed.data.name;
  const partySize = parsed.data.party_size;
  let rsvpId = existing?.id;

  if (rsvpId) {
    const { error } = await admin
      .from("rsvps")
      .update({
        email: parsed.data.email,
        parent_name: name,
        child_name: name,
        party_size: partySize,
        response: parsed.data.response,
        note: parsed.data.note,
      })
      .eq("id", rsvpId);
    if (error) return { ok: false, error: error.message };
    await admin.from("rsvp_attendees").delete().eq("rsvp_id", rsvpId);
  } else {
    const { data, error } = await admin
      .from("rsvps")
      .insert({
        event_id: eventId,
        user_id: null,
        email: parsed.data.email,
        manage_token: manageToken,
        parent_name: name,
        child_name: name,
        party_size: partySize,
        response: parsed.data.response,
        note: parsed.data.note,
      })
      .select("id")
      .single();
    if (error || !data) {
      if (error?.code === "23505") {
        return {
          ok: false,
          error: "That email already RSVP’d. Use the link from your confirmation email to update.",
        };
      }
      return { ok: false, error: error?.message ?? "Could not save RSVP" };
    }
    rsvpId = data.id;
  }

  cookieStore.set(rsvpCookieName(shareSlug), manageToken, rsvpCookieOptions());

  const appUrl = publicSiteUrl();
  const manageUrl = `${appUrl}/i/${shareSlug}?m=${manageToken}`;
  const mail = rsvpConfirmationEmail({
    parentName: name,
    eventTitle: event.title,
    childName: event.child_name,
    startsAt: event.starts_at,
    endsAt: event.ends_at,
    timezone: event.timezone,
    venueName: event.venue_name,
    venueAddress: event.venue_address,
    description: event.description,
    response: parsed.data.response,
    manageUrl,
  });
  const sent = await sendEmail({
    to: parsed.data.email,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
  });

  revalidatePath(`/i/${shareSlug}`);
  return { ok: true, emailSent: sent.sent, manageUrl };
}

function publicSiteUrl() {
  const explicit = process.env.PUBLIC_APP_URL?.replace(/\/$/, "");
  if (explicit) return explicit;
  const next = (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "");
  if (next && !next.includes("localhost") && !next.includes("127.0.0.1")) return next;
  return "https://tiny-bash.com";
}
