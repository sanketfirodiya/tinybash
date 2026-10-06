"use client";

import { useState } from "react";
import { submitRsvp } from "@/app/actions/rsvp";
import { MAX_PARTY_SIZE, MIN_PARTY_SIZE, titleCaseName } from "@/lib/validations";
import type { Rsvp } from "@/lib/database.types";

type Props = {
  eventId: string;
  shareSlug: string;
  existing?: Rsvp | null;
};

export function RsvpPanel({ eventId, shareSlug, existing }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(!!existing);
  const [manageUrl, setManageUrl] = useState<string | null>(null);
  const [response, setResponse] = useState<"yes" | "no">(existing?.response ?? "yes");
  const [name, setName] = useState(existing?.parent_name ?? "");

  async function onSubmit(formData: FormData) {
    setError(null);
    setPending(true);
    formData.set("response", response);
    formData.set("name", titleCaseName(name));

    const result = await submitRsvp(eventId, shareSlug, formData);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setSaved(true);
    setName(titleCaseName(name));
    setManageUrl(result.emailSent ? null : result.manageUrl);
    setMessage(
      result.emailSent
        ? "RSVP saved. We emailed you a private link if you need to update it."
        : "RSVP saved. We couldn’t send email yet — bookmark this page to update later.",
    );
  }

  const defaultPartySize = Math.min(
    MAX_PARTY_SIZE,
    Math.max(MIN_PARTY_SIZE, existing?.party_size ?? 1),
  );

  return (
    <section className="story-card p-5 sm:p-6">
      <h2 className="font-display text-2xl font-semibold">
        {saved ? "Update your RSVP" : "Your RSVP"}
      </h2>
      <p className="mt-2 text-sm text-ink-soft">
        We’ll email you a private link so you can change this later.
      </p>
      <form action={onSubmit} className="mt-4 space-y-4">
        <input type="hidden" name="manage_token" value={existing?.manage_token ?? ""} />
        <div className="flex gap-2">
          {(["yes", "no"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setResponse(value)}
              className={`flex-1 rounded-full border-2 px-3 py-2 text-sm font-extrabold ${
                response === value
                  ? "border-sage-deep bg-sage/30 text-ink"
                  : "border-stroke bg-white text-ink-soft"
              }`}
            >
              {value === "yes" ? "We’ll be there" : "Can’t make it"}
            </button>
          ))}
        </div>
        <div>
          <label className="story-label" htmlFor="name">
            Name
          </label>
          <input
            id="name"
            name="name"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => setName(titleCaseName(name))}
            className="story-input"
            placeholder="Jordan Lee"
          />
        </div>
        <div>
          <label className="story-label" htmlFor="party_size">
            Total guests
          </label>
          <select
            id="party_size"
            name="party_size"
            defaultValue={defaultPartySize}
            className="story-input"
          >
            {Array.from({ length: MAX_PARTY_SIZE - MIN_PARTY_SIZE + 1 }, (_, i) => {
              const n = MIN_PARTY_SIZE + i;
              return (
                <option key={n} value={n}>
                  {n}
                </option>
              );
            })}
          </select>
        </div>
        <div>
          <label className="story-label" htmlFor="note">
            Note (optional)
          </label>
          <textarea
            id="note"
            name="note"
            rows={2}
            defaultValue={existing?.note ?? ""}
            className="story-input"
            placeholder="Allergies, arrival time, etc."
          />
        </div>
        <div>
          <label className="story-label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={existing?.email ?? ""}
            className="story-input"
            placeholder="you@example.com"
          />
        </div>
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "Saving…" : saved ? "Update RSVP" : "Send RSVP"}
        </button>
      </form>
      {error && <ErrorText text={error} />}
      {message && <OkText text={message} />}
      {manageUrl && (
        <p className="mt-3 break-all text-xs text-ink-soft">
          Update anytime: {manageUrl}
        </p>
      )}
    </section>
  );
}

function ErrorText({ text }: { text: string }) {
  return (
    <p className="mt-3 rounded-xl bg-blush/30 px-3 py-2 text-sm font-semibold text-blush-deep">
      {text}
    </p>
  );
}

function OkText({ text }: { text: string }) {
  return (
    <p className="mt-3 rounded-xl bg-sage/20 px-3 py-2 text-sm font-semibold text-sage-deep">
      {text}
    </p>
  );
}
