"use client";

import { useState, useTransition } from "react";
import { sendYesReminders } from "@/app/actions/reminders";

export function RemindYesButton({
  eventId,
  count,
}: {
  eventId: string;
  count: number;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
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
          startTransition(async () => {
            const result = await sendYesReminders(eventId);
            if (!result.ok) {
              setError(result.error);
              return;
            }
            const failed =
              result.failed > 0 ? ` ${result.failed} couldn’t be sent.` : "";
            setMessage(
              `Reminder sent to ${result.sent} ${result.sent === 1 ? "guest" : "guests"}.${failed}`,
            );
          });
        }}
      >
        {pending ? "Sending…" : "Remind yes RSVPs"}
      </button>
      {message && <p className="text-sm font-semibold text-ink">{message}</p>}
      {error && <p className="text-sm font-semibold text-blush-deep">{error}</p>}
    </div>
  );
}
