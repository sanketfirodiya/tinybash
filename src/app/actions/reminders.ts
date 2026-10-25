"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isEventManager } from "@/lib/host-access";
import { publicSiteUrl } from "@/lib/public-event";
import { sendEmail } from "@/lib/email/send";
import { rsvpReminderEmail } from "@/lib/email/rsvp-reminder";

export type ReminderFailure = { email: string; error: string };

export type ReminderResult =
  | { ok: true; sent: number; failed: ReminderFailure[] }
  | { ok: false; error: string };

export async function sendYesReminders(eventId: string): Promise<ReminderResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  if (!(await isEventManager(supabase, eventId, user))) {
    return { ok: false, error: "You don’t have access to this invite" };
  }

  const { data: event } = await supabase
    .from("events")
    .select(
      "id, title, description, child_name, starts_at, ends_at, timezone, venue_name, venue_address, share_slug",
    )
    .eq("id", eventId)
    .maybeSingle();

  if (!event) return { ok: false, error: "Event not found" };

  const { data: rsvps, error } = await supabase
    .from("rsvps")
    .select("email, parent_name, manage_token, response")
    .eq("event_id", eventId)
    .eq("response", "yes");

  if (error) return { ok: false, error: error.message };

  const guests = (rsvps ?? []).filter((r) => r.email?.trim());
  if (guests.length === 0) {
    return { ok: false, error: "No yes RSVPs with an email address" };
  }

  const inviteUrl = `${publicSiteUrl()}/i/${event.share_slug}`;
  let sent = 0;
  const failed: ReminderFailure[] = [];

  // Resend caps at 10 requests/sec — stay under it and retry once if we still hit it.
  for (let i = 0; i < guests.length; i++) {
    if (i > 0) await sleep(150);

    const guest = guests[i]!;
    const email = guest.email!.trim();
    const mail = rsvpReminderEmail({
      parentName: guest.parent_name,
      eventTitle: event.title,
      childName: event.child_name,
      startsAt: event.starts_at,
      endsAt: event.ends_at,
      timezone: event.timezone,
      venueName: event.venue_name,
      venueAddress: event.venue_address,
      description: event.description,
      inviteUrl,
      manageUrl: `${inviteUrl}?m=${guest.manage_token}`,
    });

    let result = await sendEmail({
      to: email,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    });

    if (!result.sent && isRateLimitError(result.error)) {
      await sleep(1100);
      result = await sendEmail({
        to: email,
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      });
    }

    if (result.sent) {
      sent += 1;
    } else {
      const reason = result.error ?? "Unknown send error";
      console.error("[reminders] failed", { eventId, email, error: reason });
      failed.push({ email, error: reason });
    }
  }

  if (sent === 0) {
    const sample = failed[0]?.error;
    return {
      ok: false,
      error: sample
        ? `Couldn’t send reminder emails (${sample})`
        : "Couldn’t send reminder emails",
    };
  }

  return { ok: true, sent, failed };
}

function isRateLimitError(error?: string) {
  return !!error && /rate limit/i.test(error);
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
