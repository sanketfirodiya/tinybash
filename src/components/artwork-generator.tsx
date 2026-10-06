"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MAX_ARTWORK_GENERATIONS } from "@/lib/artwork/prompt";

export function ArtworkGenerator({
  eventId,
  generations,
  status,
}: {
  eventId: string;
  generations: number;
  status: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const remaining = MAX_ARTWORK_GENERATIONS - generations;

  async function generate() {
    setError(null);
    setPending(true);
    try {
      const res = await fetch("/api/artwork/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Generation failed");
      } else {
        router.refresh();
      }
    } catch {
      setError("Network error while generating artwork");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="story-card space-y-3 p-5">
      <h2 className="font-display text-xl font-semibold">Invite artwork</h2>
      <p className="text-sm text-ink-soft">
        We’ll paint an original storybook poster from your theme description — no copyrighted
        characters. {remaining} generation{remaining === 1 ? "" : "s"} left.
      </p>
      <p className="text-xs font-bold uppercase tracking-wide text-ink-soft">
        Status: {pending || status === "generating" ? "generating…" : status}
      </p>
      <button
        type="button"
        onClick={generate}
        disabled={pending || remaining <= 0}
        className="btn-primary"
      >
        {pending
          ? "Painting…"
          : generations === 0
            ? "Generate poster"
            : "Regenerate poster"}
      </button>
      {error && (
        <p className="rounded-xl bg-blush/30 px-3 py-2 text-sm font-semibold text-blush-deep">
          {error}
        </p>
      )}
    </div>
  );
}
