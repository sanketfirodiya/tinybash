import type { Rsvp } from "@/lib/database.types";

type Guest = Rsvp & { attendees: { name: string }[] };

export function GuestList({
  guests,
  canView,
  reason,
}: {
  guests: Guest[];
  canView: boolean;
  reason?: string;
}) {
  if (!canView) {
    return (
      <section className="story-card p-5">
        <h2 className="font-display text-xl font-semibold">Guest list</h2>
        <p className="mt-2 text-sm text-ink-soft">
          {reason ?? "RSVP to see who’s coming."}
        </p>
      </section>
    );
  }

  const yes = guests.filter((g) => g.response === "yes");
  const no = guests.filter((g) => g.response === "no");

  return (
    <section className="story-card p-5">
      <h2 className="font-display text-xl font-semibold">Guest list</h2>
      <p className="mt-1 text-sm text-ink-soft">
        {yes.length} yes · {no.length} no
      </p>
      <ul className="mt-4 space-y-3">
        {guests.length === 0 && (
          <li className="text-sm text-ink-soft">No RSVPs yet — be the first!</li>
        )}
        {guests.map((g) => (
          <li key={g.id} className="rounded-xl border border-stroke bg-white/70 px-3 py-2">
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-ink">
                {g.parent_name}
                <span className="font-semibold text-ink-soft"> · {g.child_name}</span>
              </p>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-extrabold uppercase ${
                  g.response === "yes"
                    ? "bg-sage/30 text-sage-deep"
                    : "bg-blush/30 text-blush-deep"
                }`}
              >
                {g.response}
              </span>
            </div>
            {g.attendees.length > 0 && (
              <p className="mt-1 text-xs text-ink-soft">
                + {g.attendees.map((a) => a.name).join(", ")}
              </p>
            )}
            {g.note && <p className="mt-1 text-xs italic text-ink-soft">{g.note}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
