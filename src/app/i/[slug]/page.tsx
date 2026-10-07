import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { getArtworkSignedUrl } from "@/lib/artwork/url";
import { getPublishedEventBySlug, publicSiteUrl } from "@/lib/public-event";
import { formatEventWhen } from "@/lib/datetime";
import { isEventManager } from "@/lib/host-access";
import { InvitePoster } from "@/components/invite-poster";
import { RsvpPanel } from "@/components/rsvp-panel";
import { GuestList } from "@/components/guest-list";
import { rsvpCookieName } from "@/lib/rsvp-cookie";
import type { Rsvp } from "@/lib/database.types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getPublishedEventBySlug(slug);
  if (!event) return { title: "Invite" };

  const title = event.title;
  const when = formatEventWhen(event.starts_at, event.ends_at, event.timezone);
  const description = `Celebrating ${event.child_name} · ${when}`;

  const pageUrl = `${publicSiteUrl()}/i/${slug}`;
  // Absolute /og URL: raw artwork bytes when ready, pear card otherwise.
  // Faster and more reliable for WhatsApp/iMessage than only relying on
  // the file-based opengraph-image convention.
  const imageUrl = `${pageUrl}/og`;

  return {
    title,
    description,
    alternates: { canonical: pageUrl },
    openGraph: {
      title,
      description,
      type: "website",
      url: pageUrl,
      siteName: "TinyBash",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
          type: "image/jpeg",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function PublicInvitePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ m?: string }>;
}) {
  const { slug } = await params;
  const { m } = await searchParams;
  const event = await getPublishedEventBySlug(slug);

  if (!event) notFound();

  const supabase = await createClient();
  const cookieStore = await cookies();
  const manageToken = m?.trim() || cookieStore.get(rsvpCookieName(slug))?.value || "";

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isHost = !!user && (await isEventManager(supabase, event.id, user));

  let existing = null as Rsvp | null;
  if (manageToken) {
    existing = await loadOwnRsvpByToken(event.id, manageToken);
  }

  const canViewGuestList =
    isHost || (event.guest_list_visibility === "verified_rsvp" && !!existing);

  let guests: Awaited<ReturnType<typeof loadGuests>> = [];
  if (canViewGuestList) {
    guests = await loadGuests(event.id);
  }

  const artworkUrl = await getArtworkSignedUrl(event.artwork_path);

  return (
    <main className="mx-auto grid w-full max-w-5xl gap-8 px-4 pb-16 pt-2 sm:px-6 lg:grid-cols-2">
      <InvitePoster event={event} artworkUrl={artworkUrl} />
      <div className="space-y-5">
        <RsvpPanel eventId={event.id} shareSlug={event.share_slug} existing={existing} />
        <GuestList
          guests={guests}
          canView={canViewGuestList}
          reason={
            event.guest_list_visibility === "host_only"
              ? "The host kept the guest list private."
              : "RSVP to see who’s coming."
          }
        />
      </div>
    </main>
  );
}

async function loadOwnRsvpByToken(eventId: string, token: string) {
  const admin = createServiceClient();
  const { data } = await admin
    .from("rsvps")
    .select("*")
    .eq("event_id", eventId)
    .eq("manage_token", token)
    .maybeSingle();

  return data;
}

async function loadGuests(eventId: string) {
  const admin = createServiceClient();
  const { data } = await admin
    .from("rsvps")
    .select("*, rsvp_attendees(name)")
    .eq("event_id", eventId)
    .order("created_at", { ascending: true });

  return (data ?? []).map((r) => ({
    ...r,
    attendees: (r.rsvp_attendees as { name: string }[] | null) ?? [],
  }));
}
