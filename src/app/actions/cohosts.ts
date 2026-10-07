"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { normalizeEmail } from "@/lib/host-access";
import { publicSiteUrl } from "@/lib/public-event";
import { sendEmail } from "@/lib/email/send";
import { cohostInviteEmail } from "@/lib/email/cohost-invite";

export type ActionResult = { ok: true } | { ok: false; error: string };

const emailSchema = z.string().trim().email().max(160);

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

export async function inviteCohost(
  eventId: string,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) {
    return { ok: false, error: "Enter a valid email address" };
  }

  const { supabase, user } = await requireUser();
  const email = normalizeEmail(parsed.data);

  if (user.email && normalizeEmail(user.email) === email) {
    return { ok: false, error: "You can’t invite yourself" };
  }

  const { data: event } = await supabase
    .from("events")
    .select("id, title, child_name, host_id")
    .eq("id", eventId)
    .eq("host_id", user.id)
    .maybeSingle();

  if (!event) {
    return { ok: false, error: "Only the main host can add co-hosts" };
  }

  const { count } = await supabase
    .from("event_cohosts")
    .select("id", { count: "exact", head: true })
    .eq("event_id", eventId);

  if ((count ?? 0) >= 10) {
    return { ok: false, error: "You can add up to 10 co-hosts" };
  }

  const { data: existing } = await supabase
    .from("event_cohosts")
    .select("id")
    .eq("event_id", eventId)
    .eq("email", email)
    .maybeSingle();

  if (existing) {
    return { ok: false, error: "That email is already a co-host" };
  }

  const { error } = await supabase.from("event_cohosts").insert({
    event_id: eventId,
    email,
    invited_by: user.id,
    user_id: null,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  const acceptUrl = `${publicSiteUrl()}/login?next=${encodeURIComponent(`/dashboard/events/${eventId}`)}`;
  const hostName =
    (user.user_metadata?.full_name as string | undefined)?.trim() ||
    user.email?.split("@")[0] ||
    "A TinyBash host";
  const mail = cohostInviteEmail({
    hostName,
    eventTitle: event.title,
    childName: event.child_name,
    acceptUrl,
  });
  const sent = await sendEmail({
    to: email,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
  });

  revalidatePath(`/dashboard/events/${eventId}`);
  revalidatePath("/dashboard");

  if (!sent.sent) {
    return {
      ok: false,
      error: "Co-host added, but the invite email couldn’t be sent. Ask them to sign in with that email.",
    };
  }

  return { ok: true };
}

export async function removeCohost(
  eventId: string,
  cohostId: string,
): Promise<ActionResult> {
  const { supabase, user } = await requireUser();

  const { data: event } = await supabase
    .from("events")
    .select("id")
    .eq("id", eventId)
    .eq("host_id", user.id)
    .maybeSingle();

  if (!event) {
    return { ok: false, error: "Only the main host can remove co-hosts" };
  }

  const { error } = await supabase
    .from("event_cohosts")
    .delete()
    .eq("id", cohostId)
    .eq("event_id", eventId);

  if (error) return { ok: false, error: error.message };

  revalidatePath(`/dashboard/events/${eventId}`);
  revalidatePath("/dashboard");
  return { ok: true };
}
