import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatEventWhen } from "@/lib/datetime";
import { listManagedEventIds } from "@/lib/host-access";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { hostIds, cohostIds } = await listManagedEventIds(supabase, user!);
  const managedIds = Array.from(new Set([...hostIds, ...cohostIds]));
  const hostIdSet = new Set(hostIds);

  const { data: events } =
    managedIds.length === 0
      ? { data: [] as never[] }
      : await supabase
          .from("events")
          .select("*, rsvps(id, response)")
          .in("id", managedIds)
          .order("starts_at", { ascending: true });

  const list = events ?? [];

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-16 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold">Your parties</h1>
          <p className="mt-1 text-ink-soft">Create invites and track RSVPs.</p>
        </div>
        <Link href="/dashboard/events/new" className="btn-primary">
          New invite
        </Link>
      </div>

      {list.length === 0 ? (
        <div className="story-card mt-10 p-8 text-center">
          <p className="text-4xl">🧁</p>
          <h2 className="font-display mt-3 text-2xl">No invites yet</h2>
          <p className="mt-2 text-sm text-ink-soft">
            Create your first kids birthday invite in a couple of minutes.
          </p>
          <Link href="/dashboard/events/new" className="btn-primary mt-5 inline-flex">
            Create invite
          </Link>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4">
          {list.map((event) => {
            const rsvps = (event.rsvps as { id: string; response: string }[]) ?? [];
            const yes = rsvps.filter((r) => r.response === "yes").length;
            const no = rsvps.filter((r) => r.response === "no").length;
            const isCohost = !hostIdSet.has(event.id);
            return (
              <li key={event.id}>
                <Link
                  href={`/dashboard/events/${event.id}`}
                  className="story-card block p-5 transition hover:-translate-y-0.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-2xl font-semibold">
                        {event.title}
                      </h2>
                      <p className="mt-1 text-sm text-ink-soft">
                        {formatEventWhen(event.starts_at, event.ends_at, event.timezone)}
                        {isCohost ? " · Co-host" : ""}
                      </p>
                    </div>
                    <p className="rounded-full bg-cream-deep px-3 py-1 text-sm font-bold">
                      {yes} yes · {no} no
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
