import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import { format } from "date-fns";

/** Combine local date+time strings in an IANA timezone into a UTC ISO string. */
export function localDateTimeToUtcIso(
  date: string,
  time: string,
  timezone: string,
): string {
  const local = `${date}T${time}:00`;
  return fromZonedTime(local, timezone).toISOString();
}

export function utcIsoToLocalParts(iso: string, timezone: string) {
  return {
    date: formatInTimeZone(iso, timezone, "yyyy-MM-dd"),
    time: formatInTimeZone(iso, timezone, "HH:mm"),
  };
}

export function formatEventWhen(
  startsAt: string,
  endsAt: string | null,
  timezone: string,
): string {
  const start = formatInTimeZone(startsAt, timezone, "EEEE, MMM d · h:mm a");
  if (!endsAt) {
    return `${start} (${formatInTimeZone(startsAt, timezone, "zzz")})`;
  }
  const sameDay =
    formatInTimeZone(startsAt, timezone, "yyyy-MM-dd") ===
    formatInTimeZone(endsAt, timezone, "yyyy-MM-dd");
  const end = sameDay
    ? formatInTimeZone(endsAt, timezone, "h:mm a")
    : formatInTimeZone(endsAt, timezone, "EEEE, MMM d · h:mm a");
  return `${start} – ${end} (${formatInTimeZone(startsAt, timezone, "zzz")})`;
}

export function formatShortDate(iso: string, timezone: string): string {
  return formatInTimeZone(iso, timezone, "MMM d, yyyy");
}

export function formatClock(iso: string, timezone: string): string {
  return formatInTimeZone(iso, timezone, "h:mm a");
}

export function formatRelativeCalendarDay(iso: string): string {
  return format(new Date(iso), "MMM d");
}
