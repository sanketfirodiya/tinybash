import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getArtworkSignedUrl } from "@/lib/artwork/url";
import { isEventManager, isPrimaryHost, normalizeEmail } from "@/lib/host-access";
import { InvitePoster } from "@/components/invite-poster";
import { ArtworkGenerator } from "@/components/artwork-generator";
import { EventActions } from "@/components/event-actions";
import { GuestList } from "@/components/guest-list";
import { CohostPanel } from "@/components/cohost-panel";
import { RemindYesButton } from "@/components/remind-yes-button";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !(await isEventManager(supabase, id, user))) {
    notFound();
  }

  const { data: event } = await supabase.from("events").select("*").eq("id", id).single();

  if (!event) notFound();

  if (event.status !== "published") {
    await supabase.from("events").update({ status: "published" }).eq("id", event.id);
    event.status = "published";
  }

  const email = user.email ? normalizeEmail(user.email) : "";
  if (email) {
    await supabase
      .from("event_cohosts")
      .update({ user_id: user.id })
      .eq("event_id", event.id)
      .eq("email", email)
      .is("user_id", null);
  }

  const { data: rsvps } = await supabase
    .from("rsvps")
    .select("*, rsvp_attendees(name)")
    .eq("event_id", event.id)
    .order("created_at", { ascending: true });

  const guests = (rsvps ?? []).map((r) => ({
    ...r,
    attendees: (r.rsvp_attendees as { name: string }[]) ?? [],
  }));

  const { data: cohostRows } = await supabase
    .from("event_cohosts")
    .select("id, email")
    .eq("event_id", event.id)
    .order("created_at", { ascending: true });

  const artworkUrl = await getArtworkSignedUrl(event.artwork_path);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3002";
  const shareUrl = `${appUrl}/i/${event.share_slug}`;
  const primary = isPrimaryHost(event, user.id);

  return (
    <main className="mx-auto grid w-full max-w-5xl gap-8 px-4 pb-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-5">
        <div>
          <Link href="/dashboard" className="text-sm font-bold text-ink-soft hover:text-ink">
            ← Dashboard
          </Link>
          <h1 className="font-display mt-2 text-4xl font-semibold">{event.title}</h1>
          {!primary && (
            <p className="mt-2 text-sm font-bold uppercase tracking-wide text-ink-soft">
              Co-host
            </p>
          )}
          {event.description && (
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink-soft">
              {event.description}
            </p>
          )}
        </div>

        <EventActions eventId={event.id} shareUrl={shareUrl} canDelete={primary} />

        <CohostPanel
          eventId={event.id}
          cohosts={cohostRows ?? []}
          canManage={primary}
        />

        <ArtworkGenerator
          eventId={event.id}
          generations={event.artwork_generations}
          status={event.artwork_status}
        />

        <RemindYesButton
          eventId={event.id}
          count={guests.filter((g) => g.response === "yes" && g.email?.trim()).length}
        />

        <GuestList guests={guests} canView />
      </div>

      <div>
        <p className="mb-3 text-sm font-bold uppercase tracking-wide text-ink-soft">
          Invite preview
        </p>
        <InvitePoster event={event} artworkUrl={artworkUrl} />
      </div>
    </main>
  );
}
