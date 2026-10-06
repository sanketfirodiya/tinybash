"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { publishEvent, unpublishEvent, deleteEvent } from "@/app/actions/events";
import { CopyLinkButton } from "@/components/copy-link-button";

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
    <div className="space-y-3">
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
          <>
            <a href={shareUrl} target="_blank" rel="noreferrer" className="btn-primary text-sm">
              Open public page
            </a>
            <CopyLinkButton url={shareUrl} />
            <button
              type="button"
              disabled={pending}
              className="btn-secondary text-sm"
              onClick={() => run(() => unpublishEvent(eventId))}
            >
              Unpublish
            </button>
          </>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Link href={`/dashboard/events/${eventId}/edit`} className="btn-secondary text-sm">
          Edit details
        </Link>
        <button
          type="button"
          disabled={pending}
          className="btn-danger text-sm"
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
      </div>
      {error && <p className="text-sm font-semibold text-blush-deep">{error}</p>}
    </div>
  );
}
