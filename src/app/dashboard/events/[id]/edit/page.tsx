import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isEventManager } from "@/lib/host-access";
import { EventForm } from "@/components/event-form";

export default async function EditEventPage({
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

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-16 sm:px-6">
      <Link
        href={`/dashboard/events/${event.id}`}
        className="text-sm font-bold text-ink-soft hover:text-ink"
      >
        ← Back to invite
      </Link>
      <h1 className="font-display mt-2 text-4xl font-semibold">Edit invite</h1>
      <p className="mt-1 mb-6 text-ink-soft">Update details and settings anytime.</p>
      <EventForm mode="edit" event={event} />
    </main>
  );
}
