"use client";

import { useState, useTransition } from "react";
import { sendYesReminders, type ReminderFailure } from "@/app/actions/reminders";

export function RemindYesButton({
  eventId,
  count,
}: {
  eventId: string;
  count: number;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [failures, setFailures] = useState<ReminderFailure[]>([]);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-2">
      <button
        type="button"
        className="btn-secondary text-sm"
        disabled={pending || count === 0}
        onClick={() => {
          const label = count === 1 ? "1 guest who said yes" : `${count} guests who said yes`;
          if (!confirm(`Send a reminder email to ${label}?`)) return;
          setError(null);
          setMessage(null);
          setFailures([]);
          startTransition(async () => {
            const result = await sendYesReminders(eventId);
            if (!result.ok) {
              setError(result.error);
              return;
            }
            setMessage(
              `Reminder sent to ${result.sent} ${result.sent === 1 ? "guest" : "guests"}.`,
            );
            setFailures(result.failed);
          });
        }}
      >
        {pending ? "Sending…" : "Remind yes RSVPs"}
      </button>
      {message && <p className="text-sm font-semibold text-ink">{message}</p>}
      {failures.length > 0 && (
        <div className="rounded-xl bg-blush/20 px-3 py-2 text-sm text-blush-deep">
          <p className="font-semibold">
            {failures.length} couldn’t be sent:
          </p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {failures.map((f) => (
              <li key={f.email}>
                <span className="font-bold">{f.email}</span>
                {f.error ? ` — ${f.error}` : ""}
              </li>
            ))}
          </ul>
        </div>
      )}
      {error && <p className="text-sm font-semibold text-blush-deep">{error}</p>}
    </div>
  );
}
