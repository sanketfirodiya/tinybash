"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { normalizeUsPhone } from "@/lib/phone";
import { submitRsvp } from "@/app/actions/rsvp";
import { MAX_ADDITIONAL_ATTENDEES } from "@/lib/validations";
import type { Rsvp } from "@/lib/database.types";

type Props = {
  eventId: string;
  shareSlug: string;
  isVerified: boolean;
  existing?: (Rsvp & { attendees: string[] }) | null;
};

export function RsvpPanel({
  eventId,
  shareSlug,
  isVerified,
  existing,
}: Props) {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp" | "form">(
    isVerified ? "form" : "phone",
  );
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [response, setResponse] = useState<"yes" | "no">(existing?.response ?? "yes");
  const [attendeeSlots, setAttendeeSlots] = useState<string[]>(
    existing?.attendees?.length ? existing.attendees : [""],
  );

  const returnPath = useMemo(() => `/i/${shareSlug}`, [shareSlug]);

  async function sendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    const normalized = normalizeUsPhone(phone);
    if (!normalized) {
      setError("Enter a valid US phone number");
      return;
    }
    setPending(true);
    const supabase = createClient();
    // Preserve return path for after OTP (phone auth stays on this page).
    sessionStorage.setItem("tinybash_rsvp_return", returnPath);
    const { error: authError } = await supabase.auth.signInWithOtp({
      phone: normalized,
    });
    setPending(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    setStep("otp");
    setMessage("We texted you a 6-digit code.");
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const normalized = normalizeUsPhone(phone);
    if (!normalized) {
      setError("Enter a valid US phone number");
      return;
    }
    setPending(true);
    const supabase = createClient();
    const { error: authError } = await supabase.auth.verifyOtp({
      phone: normalized,
      token: otp,
      type: "sms",
    });
    setPending(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    setStep("form");
    setMessage("Phone verified — you’re ready to RSVP.");
  }

  async function onSubmit(formData: FormData) {
    setError(null);
    setPending(true);
    formData.set("response", response);
    // Replace multi attendees from controlled inputs
    formData.delete("additional_attendees");
    attendeeSlots
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((name) => formData.append("additional_attendees", name));

    const result = await submitRsvp(eventId, shareSlug, formData);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMessage(existing ? "RSVP updated." : "RSVP saved — see you there!");
  }

  if (step === "phone") {
    return (
      <section className="story-card p-5 sm:p-6">
        <h2 className="font-display text-2xl font-semibold">RSVP with your phone</h2>
        <p className="mt-2 text-sm text-ink-soft">
          We use a one-time code so shared invite links stay spam-free. US numbers only.
        </p>
        <form onSubmit={sendOtp} className="mt-4 space-y-3">
          <div>
            <label className="story-label" htmlFor="phone">
              Mobile number
            </label>
            <input
              id="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="story-input"
              placeholder="(555) 123-4567"
              required
            />
          </div>
          <button type="submit" disabled={pending} className="btn-primary">
            {pending ? "Sending…" : "Send code"}
          </button>
        </form>
        {error && <ErrorText text={error} />}
        {message && <OkText text={message} />}
      </section>
    );
  }

  if (step === "otp") {
    return (
      <section className="story-card p-5 sm:p-6">
        <h2 className="font-display text-2xl font-semibold">Enter your code</h2>
        <form onSubmit={verifyOtp} className="mt-4 space-y-3">
          <div>
            <label className="story-label" htmlFor="otp">
              6-digit code
            </label>
            <input
              id="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="story-input"
              placeholder="123456"
              required
            />
          </div>
          <button type="submit" disabled={pending} className="btn-primary">
            {pending ? "Verifying…" : "Verify & continue"}
          </button>
          <button
            type="button"
            className="block text-sm font-bold text-ink-soft hover:text-ink"
            onClick={() => setStep("phone")}
          >
            Use a different number
          </button>
        </form>
        {error && <ErrorText text={error} />}
        {message && <OkText text={message} />}
      </section>
    );
  }

  return (
    <section className="story-card p-5 sm:p-6">
      <h2 className="font-display text-2xl font-semibold">
        {existing ? "Update your RSVP" : "Your RSVP"}
      </h2>
      <form action={onSubmit} className="mt-4 space-y-4">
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
          <label className="story-label" htmlFor="parent_name">
            Your name
          </label>
          <input
            id="parent_name"
            name="parent_name"
            required
            defaultValue={existing?.parent_name ?? ""}
            className="story-input"
          />
        </div>
        <div>
          <label className="story-label" htmlFor="child_name">
            Attending child’s name
          </label>
          <input
            id="child_name"
            name="child_name"
            required
            defaultValue={existing?.child_name ?? ""}
            className="story-input"
          />
        </div>
        <div className="space-y-2">
            <p className="story-label">
              Additional guests (up to {MAX_ADDITIONAL_ATTENDEES})
            </p>
            {attendeeSlots.map((value, idx) => (
              <input
                key={idx}
                value={value}
                onChange={(e) => {
                  const next = [...attendeeSlots];
                  next[idx] = e.target.value;
                  setAttendeeSlots(next);
                }}
                className="story-input"
                placeholder={`Guest ${idx + 1} name`}
              />
            ))}
            {attendeeSlots.length < MAX_ADDITIONAL_ATTENDEES && (
              <button
                type="button"
                className="text-sm font-bold text-sage-deep"
                onClick={() => setAttendeeSlots([...attendeeSlots, ""])}
              >
                + Add another guest
              </button>
            )}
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
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "Saving…" : existing ? "Update RSVP" : "Send RSVP"}
        </button>
      </form>
      {error && <ErrorText text={error} />}
      {message && <OkText text={message} />}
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
