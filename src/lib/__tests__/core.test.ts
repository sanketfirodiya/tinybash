import { describe, expect, it } from "vitest";
import { normalizeUsPhone, formatUsPhoneDisplay } from "../phone";
import { abstractCopyrightedThemes, buildArtworkPrompt } from "../artwork/prompt";
import { localDateTimeToUtcIso } from "../datetime";
import { eventFormSchema, rsvpFormSchema } from "../validations";

describe("normalizeUsPhone", () => {
  it("accepts common US formats", () => {
    expect(normalizeUsPhone("(555) 123-4567")).toBe("+15551234567");
    expect(normalizeUsPhone("5551234567")).toBe("+15551234567");
    expect(normalizeUsPhone("+1 555 123 4567")).toBe("+15551234567");
  });

  it("rejects invalid numbers", () => {
    expect(normalizeUsPhone("123")).toBeNull();
    expect(normalizeUsPhone("0551234567")).toBeNull();
    expect(normalizeUsPhone("+441234567890")).toBeNull();
  });

  it("formats for display", () => {
    expect(formatUsPhoneDisplay("+15551234567")).toBe("(555) 123-4567");
  });
});

describe("artwork prompt safety", () => {
  it("abstracts named franchises into visual traits", () => {
    const result = abstractCopyrightedThemes(
      "Thomas the Train meets Mickey Mouse and K-pop demon hunters",
    );
    expect(result.toLowerCase()).not.toContain("mickey mouse");
    expect(result.toLowerCase()).not.toContain("thomas the train");
    expect(result).toMatch(/steam trains/i);
    expect(result).toMatch(/cartoon mice/i);
    expect(result).toMatch(/stage lights|neon concert/i);
  });

  it("forbids copyrighted character reproduction in prompt", () => {
    const prompt = buildArtworkPrompt("Bluey birthday", "Sam");
    expect(prompt).toMatch(/Do NOT depict any copyrighted characters/i);
    expect(prompt).toMatch(/No text/i);
  });
});

describe("event time handling", () => {
  it("converts local wall time in a timezone to UTC ISO", () => {
    const iso = localDateTimeToUtcIso("2026-07-04", "15:00", "America/Los_Angeles");
    // PDT is UTC-7
    expect(iso).toBe("2026-07-04T22:00:00.000Z");
  });
});

describe("rsvp attendee limits via schema", () => {
  it("accepts valid RSVP payloads", () => {
    const parsed = rsvpFormSchema.parse({
      parent_name: "Alex",
      child_name: "Jamie",
      response: "yes",
      note: "",
      additional_attendees: ["Taylor"],
    });
    expect(parsed.additional_attendees).toHaveLength(1);
  });

  it("rejects too many named attendees at schema max", () => {
    const result = rsvpFormSchema.safeParse({
      parent_name: "Alex",
      child_name: "Jamie",
      response: "yes",
      note: "",
      additional_attendees: Array.from({ length: 11 }, (_, i) => `Guest ${i}`),
    });
    expect(result.success).toBe(false);
  });
});

describe("event form validation", () => {
  it("requires end time after start time when provided", () => {
    const result = eventFormSchema.safeParse({
      title: "Party",
      description: "",
      child_name: "Sam",
      child_age: "",
      event_date: "2026-08-01",
      start_time: "14:00",
      end_time: "13:00",
      timezone: "America/Los_Angeles",
      venue_name: "",
      venue_address: "",
      guest_list_visibility: "verified_rsvp",
    });
    expect(result.success).toBe(false);
  });
});
