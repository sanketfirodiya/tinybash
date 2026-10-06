import type { Event } from "@/lib/database.types";
import { formatEventWhen } from "@/lib/datetime";

type Props = {
  event: Pick<
    Event,
    | "title"
    | "child_name"
    | "child_age"
    | "starts_at"
    | "ends_at"
    | "timezone"
    | "venue_name"
    | "venue_address"
    | "description"
  >;
  artworkUrl?: string | null;
  compact?: boolean;
};

export function InvitePoster({ event, artworkUrl, compact }: Props) {
  const ageLine =
    event.child_age != null ? `Turning ${event.child_age}` : "Birthday celebration";

  return (
    <article
      className={`relative overflow-hidden rounded-[1.75rem] border-2 border-stroke bg-paper shadow-[0_12px_0_rgba(44,36,28,0.06)] ${
        compact ? "" : "max-w-lg"
      }`}
    >
      <div className="relative aspect-square w-full overflow-hidden bg-gradient-to-br from-sky/40 via-butter/30 to-blush/40">
        {artworkUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={artworkUrl}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-8 text-center">
            <span className="text-5xl">🎨</span>
            <p className="font-display text-xl text-ink-soft">Artwork coming soon</p>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgba(44,36,28,0.78)] via-[rgba(44,36,28,0.35)] to-transparent p-5 pt-20 text-white">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-butter">
            {ageLine}
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold leading-tight drop-shadow">
            {event.title}
          </h1>
          <p className="mt-1 text-sm font-semibold opacity-95">
            Celebrating {event.child_name}
          </p>
        </div>
      </div>
      <div className="space-y-3 p-5">
        <p className="text-sm font-bold text-ink">
          {formatEventWhen(event.starts_at, event.ends_at, event.timezone)}
        </p>
        {(event.venue_name || event.venue_address) && (
          <div className="text-sm text-ink-soft">
            {event.venue_name && <p className="font-bold text-ink">{event.venue_name}</p>}
            {event.venue_address && (
              <p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.venue_address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-stroke underline-offset-2 hover:text-ink"
                >
                  {event.venue_address}
                </a>
              </p>
            )}
          </div>
        )}
        {event.description && (
          <p className="text-sm leading-relaxed text-ink-soft whitespace-pre-wrap">
            {event.description}
          </p>
        )}
      </div>
    </article>
  );
}
