import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getArtworkSignedUrl } from "@/lib/artwork/url";
import { InvitePoster } from "@/components/invite-poster";
import { RsvpPanel } from "@/components/rsvp-panel";
import { GuestList } from "@/components/guest-list";

export default async function PublicInvitePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("share_slug", slug)
    .eq("status", "published")
    .single();

  if (!event) notFound();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let existing = null as
    | (Awaited<ReturnType<typeof loadOwnRsvp>> & { attendees: string[] })
    | null;

  if (user) {
    existing = await loadOwnRsvp(supabase, event.id, user.id);
  }

  const canViewGuestList =
    !!user &&
    (event.host_id === user.id ||
      (event.guest_list_visibility === "verified_rsvp" && !!existing));

  let guests: Awaited<ReturnType<typeof loadGuests>> = [];
  if (canViewGuestList) {
    guests = await loadGuests(supabase, event.id);
  }

  const artworkUrl = await getArtworkSignedUrl(event.artwork_path);

  return (
    <main className="mx-auto grid w-full max-w-5xl gap-8 px-4 pb-16 pt-2 sm:px-6 lg:grid-cols-2">
      <InvitePoster event={event} artworkUrl={artworkUrl} />
      <div className="space-y-5">
        <RsvpPanel
          eventId={event.id}
          shareSlug={event.share_slug}
          isVerified={!!user}
          existing={existing}
        />
        <GuestList
          guests={guests}
          canView={canViewGuestList}
          reason={
            event.guest_list_visibility === "host_only"
              ? "The host kept the guest list private."
              : "Verify your phone and RSVP to see who’s coming."
          }
        />
      </div>
    </main>
  );
}

async function loadOwnRsvp(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  eventId: string,
  userId: string,
) {
  const { data } = await supabase
    .from("rsvps")
    .select("*, rsvp_attendees(name)")
    .eq("event_id", eventId)
    .eq("user_id", userId)
    .maybeSingle();

  if (!data) return null;
  return {
    ...data,
    attendees: ((data.rsvp_attendees as { name: string }[]) ?? []).map((a) => a.name),
  };
}

async function loadGuests(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  eventId: string,
) {
  const { data } = await supabase
    .from("rsvps")
    .select("*, rsvp_attendees(name)")
    .eq("event_id", eventId)
    .order("created_at", { ascending: true });

  return (data ?? []).map(
    (r: {
      id: string;
      event_id: string;
      user_id: string;
      parent_name: string;
      child_name: string;
      response: "yes" | "no";
      note: string;
      created_at: string;
      updated_at: string;
      rsvp_attendees: { name: string }[] | null;
    }) => ({
      ...r,
      attendees: r.rsvp_attendees ?? [],
    }),
  );
}
