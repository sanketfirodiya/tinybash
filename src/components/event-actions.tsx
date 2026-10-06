"use client";

import { useState, useTransition } from "react";
import { publishEvent, unpublishEvent, deleteEvent } from "@/app/actions/events";

export function EventActions({
  eventId,
  status,
  shareUrl,
}: {
  eventId: string;
  status: "draft" | "published";
  shareUrl: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<{ ok: boolean; error?: string }>) {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (!result.ok) setError(result.error ?? "Something went wrong");
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status === "draft" ? (
        <button
          type="button"
          disabled={pending}
          className="btn-primary text-sm"
          onClick={() => run(() => publishEvent(eventId))}
        >
          Publish invite
        </button>
      ) : (
        <button
          type="button"
          disabled={pending}
          className="btn-secondary text-sm"
          onClick={() => run(() => unpublishEvent(eventId))}
        >
          Unpublish
        </button>
      )}
      {status === "published" && (
        <a href={shareUrl} target="_blank" rel="noreferrer" className="btn-secondary text-sm">
          Open public page
        </a>
      )}
      <button
        type="button"
        disabled={pending}
        className="text-sm font-bold text-blush-deep hover:underline"
        onClick={() => {
          if (confirm("Delete this invite? This cannot be undone.")) {
            startTransition(async () => {
              await deleteEvent(eventId);
            });
          }
        }}
      >
        Delete
      </button>
      {error && <p className="w-full text-sm font-semibold text-blush-deep">{error}</p>}
    </div>
  );
}
