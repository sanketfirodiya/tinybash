"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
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
  const autoStarted = useRef(false);
  const remaining = MAX_ARTWORK_GENERATIONS - generations;
  const busy = pending || status === "generating";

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
      if (data.pending) {
        return;
      }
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

  useEffect(() => {
    if (generations > 0 || remaining <= 0) return;
    if (status === "none" && !autoStarted.current) {
      autoStarted.current = true;
      void generate();
      return;
    }
    if (status === "generating") {
      const t = setInterval(() => router.refresh(), 2500);
      return () => clearInterval(t);
    }
  }, [eventId, generations, remaining, status, router]);

  return (
    <div className="story-card space-y-3 p-5">
      <h2 className="font-display text-xl font-semibold">Invite artwork</h2>
      <p className="text-sm text-ink-soft">
        Original storybook art from your artwork description — no copyrighted characters.{" "}
        {remaining} generation{remaining === 1 ? "" : "s"} left.
      </p>
      <p className="text-xs font-bold uppercase tracking-wide text-ink-soft">
        Status: {busy ? "generating…" : status}
      </p>
      <button
        type="button"
        onClick={() => void generate()}
        disabled={busy || remaining <= 0}
        className="btn-primary"
      >
        {busy ? "Painting…" : generations === 0 ? "Generate artwork" : "Regenerate artwork"}
      </button>
      {error && (
        <p className="rounded-xl bg-blush/30 px-3 py-2 text-sm font-semibold text-blush-deep">
          {error}
        </p>
      )}
    </div>
  );
}
