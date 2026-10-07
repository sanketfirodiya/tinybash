"use client";

import { useState, useTransition } from "react";
import { inviteCohost, removeCohost } from "@/app/actions/cohosts";

type Cohost = {
  id: string;
  email: string;
};

export function CohostPanel({
  eventId,
  cohosts,
  canManage,
}: {
  eventId: string;
  cohosts: Cohost[];
  canManage: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!canManage && cohosts.length === 0) return null;

  return (
    <div className="story-card space-y-3 p-5">
      <h2 className="font-display text-xl font-semibold">Co-hosts</h2>
      <p className="text-sm text-ink-soft">
        {canManage
          ? "Invite someone to help manage this invite. They’ll get an email and see it on their dashboard after signing in."
          : "You’re a co-host on this invite."}
      </p>

      {cohosts.length > 0 && (
        <ul className="space-y-2">
          {cohosts.map((c) => (
            <li
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream-deep/60 px-3 py-2 text-sm"
            >
              <span className="font-semibold text-ink">{c.email}</span>
              {canManage && (
                <button
                  type="button"
                  disabled={pending}
                  className="text-sm font-bold text-blush-deep hover:underline disabled:opacity-50"
                  onClick={() => {
                    setError(null);
                    setMessage(null);
                    startTransition(async () => {
                      const result = await removeCohost(eventId, c.id);
                      if (!result.ok) setError(result.error);
                      else setMessage("Co-host removed");
                    });
                  }}
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {canManage && (
        <form
          className="flex flex-col gap-2 sm:flex-row"
          action={(formData) => {
            setError(null);
            setMessage(null);
            startTransition(async () => {
              const result = await inviteCohost(eventId, formData);
              if (!result.ok) setError(result.error);
              else setMessage("Invite sent");
            });
          }}
        >
          <input
            type="email"
            name="email"
            required
            placeholder="cohost@example.com"
            className="story-input flex-1"
            disabled={pending}
          />
          <button type="submit" disabled={pending} className="btn-secondary text-sm">
            {pending ? "Sending…" : "Add co-host"}
          </button>
        </form>
      )}

      {message && <p className="text-sm font-semibold text-ink">{message}</p>}
      {error && <p className="text-sm font-semibold text-blush-deep">{error}</p>}
    </div>
  );
}
