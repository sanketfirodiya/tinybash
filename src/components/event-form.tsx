"use client";

import { useState, useTransition } from "react";
import type { Event } from "@/lib/database.types";
import { usTimezones } from "@/lib/validations";
import { utcIsoToLocalParts } from "@/lib/datetime";
import { createEvent, updateEvent } from "@/app/actions/events";
import { AddressAutocomplete } from "@/components/address-autocomplete";

type Props =
  | { mode: "create"; event?: undefined }
  | { mode: "edit"; event: Event };

function defaultsFromEvent(event?: Event) {
  if (!event) {
    return {
      title: "",
      description: "",
      theme: "",
      child_name: "",
      child_age: "",
      event_date: "",
      start_time: "15:00",
      end_time: "",
      timezone: "America/Los_Angeles",
      venue_name: "",
      venue_address: "",
      guest_list_visibility: "verified_rsvp",
    };
  }
  const start = utcIsoToLocalParts(event.starts_at, event.timezone);
  const end = event.ends_at
    ? utcIsoToLocalParts(event.ends_at, event.timezone)
    : { date: "", time: "" };
  return {
    title: event.title,
    description: event.description,
    theme: event.theme ?? "",
    child_name: event.child_name,
    child_age: event.child_age?.toString() ?? "",
    event_date: start.date,
    start_time: start.time,
    end_time: end.time,
    timezone: event.timezone,
    venue_name: event.venue_name,
    venue_address: event.venue_address,
    guest_list_visibility: event.guest_list_visibility,
  };
}

export function EventForm(props: Props) {
  const initial = defaultsFromEvent(props.event);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result =
        props.mode === "create"
          ? await createEvent(formData)
          : await updateEvent(props.event.id, formData);
      if (result && "ok" in result && !result.ok) {
        setError(result.error);
      }
    });
  }

  return (
    <form action={onSubmit} className="story-card space-y-5 p-6 sm:p-8">
      <div>
        <label className="story-label" htmlFor="title">
          Party title
        </label>
        <input
          id="title"
          name="title"
          required
          defaultValue={initial.title}
          className="story-input"
          placeholder="Mia’s Train Adventure Party"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="story-label" htmlFor="child_name">
            Birthday kid
          </label>
          <input
            id="child_name"
            name="child_name"
            required
            defaultValue={initial.child_name}
            className="story-input"
            placeholder="Mia"
          />
        </div>
        <div>
          <label className="story-label" htmlFor="child_age">
            Turning age (optional)
          </label>
          <input
            id="child_age"
            name="child_age"
            type="number"
            min={0}
            max={12}
            defaultValue={initial.child_age}
            className="story-input"
            placeholder="5"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-3">
          <label className="story-label" htmlFor="event_date">
            Event date
          </label>
          <input
            id="event_date"
            name="event_date"
            type="date"
            required
            defaultValue={initial.event_date}
            className="story-input"
          />
        </div>
        <div>
          <label className="story-label" htmlFor="start_time">
            Start time
          </label>
          <input
            id="start_time"
            name="start_time"
            type="time"
            required
            defaultValue={initial.start_time}
            className="story-input"
          />
        </div>
        <div>
          <label className="story-label" htmlFor="end_time">
            End time (optional)
          </label>
          <input
            id="end_time"
            name="end_time"
            type="time"
            defaultValue={initial.end_time}
            className="story-input"
          />
        </div>
        <div>
          <label className="story-label" htmlFor="timezone">
            Timezone
          </label>
          <select
            id="timezone"
            name="timezone"
            defaultValue={initial.timezone}
            className="story-input"
          >
            {usTimezones.map((tz) => (
              <option key={tz} value={tz}>
                {tz.replace("America/", "").replace("Pacific/", "").replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="story-label" htmlFor="venue_name">
            Venue name
          </label>
          <input
            id="venue_name"
            name="venue_name"
            defaultValue={initial.venue_name}
            className="story-input"
            placeholder="Riverside Park Picnic Area"
          />
        </div>
        <div>
          <label className="story-label" htmlFor="venue_address">
            Address
          </label>
          <AddressAutocomplete defaultValue={initial.venue_address} />
        </div>
      </div>

      <div>
        <label className="story-label" htmlFor="description">
          Description for guests
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={initial.description}
          className="story-input"
          placeholder="Backyard picnic, drop-off at 2, bring sunscreen, gifts optional…"
        />
      </div>

      <div>
        <label className="story-label" htmlFor="theme">
          Artwork description
        </label>
        <textarea
          id="theme"
          name="theme"
          rows={3}
          defaultValue={initial.theme}
          className="story-input"
          placeholder="Friendly blue trains, countryside tracks, picnic blankets…"
        />
        <p className="mt-1 text-xs text-ink-soft">
          {props.mode === "create"
            ? "We’ll automatically generate the invite artwork from this description when you create the invite. You'll be able to regenerate it again if you'd like."
            : "Used the next time you generate invite artwork."}
        </p>
      </div>

      <div>
        <label className="story-label" htmlFor="guest_list_visibility">
          Guest list visibility
        </label>
        <select
          id="guest_list_visibility"
          name="guest_list_visibility"
          defaultValue={initial.guest_list_visibility}
          className="story-input"
        >
          <option value="verified_rsvp">Only after RSVP (recommended)</option>
          <option value="host_only">Host only</option>
        </select>
      </div>

      {error && (
        <p className="rounded-xl bg-blush/30 px-3 py-2 text-sm font-semibold text-blush-deep">
          {error}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-primary">
        {pending
          ? props.mode === "create"
            ? "Creating…"
            : "Saving…"
          : props.mode === "create"
            ? "Create"
            : "Save changes"}
      </button>
    </form>
  );
}
