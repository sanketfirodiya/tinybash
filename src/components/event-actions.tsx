"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { deleteEvent } from "@/app/actions/events";
import { CopyLinkButton } from "@/components/copy-link-button";

export function EventActions({
  eventId,
  shareUrl,
  canDelete,
}: {
  eventId: string;
  shareUrl: string;
  canDelete: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <a href={shareUrl} target="_blank" rel="noreferrer" className="btn-primary text-sm">
          Open public page
        </a>
        <CopyLinkButton url={shareUrl} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Link href={`/dashboard/events/${eventId}/edit`} className="btn-secondary text-sm">
          Edit details
        </Link>
        {canDelete && (
          <button
            type="button"
            disabled={pending}
            className="btn-danger text-sm"
            onClick={() => {
              if (confirm("Delete this invite? This cannot be undone.")) {
                startTransition(async () => {
                  const result = await deleteEvent(eventId);
                  if (result && "ok" in result && !result.ok) {
                    setError(result.error);
                  }
                });
              }
            }}
          >
            Delete
          </button>
        )}
      </div>
      {error && <p className="text-sm font-semibold text-blush-deep">{error}</p>}
    </div>
  );
}
