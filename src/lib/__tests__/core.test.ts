import { describe, expect, it } from "vitest";
import { normalizeUsPhone, formatUsPhoneDisplay } from "../phone";
import { abstractCopyrightedThemes, buildArtworkPrompt } from "../artwork/prompt";
import { localDateTimeToUtcIso } from "../datetime";
import { eventFormSchema, rsvpFormSchema, titleCaseName } from "../validations";
import { rsvpConfirmationEmail } from "../email/rsvp-confirmation";
import { normalizeEmail } from "../host-access";
import { cohostInviteEmail } from "../email/cohost-invite";
import { rsvpReminderEmail } from "../email/rsvp-reminder";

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

describe("rsvp form", () => {
  it("title-cases the name and accepts a party size", () => {
    const parsed = rsvpFormSchema.parse({
      email: "Alex@Example.com",
      name: "alex ray",
      response: "yes",
      note: "",
      party_size: "3",
    });
    expect(parsed.name).toBe("Alex Ray");
    expect(parsed.email).toBe("alex@example.com");
    expect(parsed.party_size).toBe(3);
  });

  it("rejects party sizes outside 1–6", () => {
    const result = rsvpFormSchema.safeParse({
      email: "alex@example.com",
      name: "Alex",
      response: "yes",
      note: "",
      party_size: 7,
    });
    expect(result.success).toBe(false);
  });

  it("title-cases each word in a name", () => {
    expect(titleCaseName("  jordan LEE ")).toBe("Jordan Lee");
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

describe("rsvp confirmation email", () => {
  it("matches TinyBash copy and escapes guest text", () => {
    const mail = rsvpConfirmationEmail({
      parentName: "Alex <host>",
      eventTitle: "Mia’s party",
      childName: "Mia",
      startsAt: "2026-07-04T22:00:00.000Z",
      endsAt: null,
      timezone: "America/Los_Angeles",
      venueName: "Park",
      venueAddress: "",
      description: "<script>alert(1)</script>",
      response: "yes",
      manageUrl: "https://tiny-bash.com/i/abc?m=token",
    });
    expect(mail.subject).toMatch(/Your RSVP/i);
    expect(mail.html).toContain("TinyBash");
    expect(mail.html).toContain("Update your RSVP");
    expect(mail.html).toContain("https://tiny-bash.com/i/abc?m=token");
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).toContain("Alex &lt;host&gt;");
  });
});

describe("rsvp reminder email", () => {
  it("includes the invite and a private update link", () => {
    const mail = rsvpReminderEmail({
      parentName: "Alex <guest>",
      eventTitle: "Mia’s party",
      childName: "Mia",
      startsAt: "2026-07-04T22:00:00.000Z",
      endsAt: null,
      timezone: "America/Los_Angeles",
      venueName: "Park",
      venueAddress: "1 Main St",
      description: "",
      inviteUrl: "https://tiny-bash.com/i/abc",
      manageUrl: "https://tiny-bash.com/i/abc?m=token",
    });
    expect(mail.subject).toBe("Reminder: Mia’s party");
    expect(mail.html).toContain("View the invite");
    expect(mail.html).toContain("https://tiny-bash.com/i/abc?m=token");
    expect(mail.html).toContain("Alex &lt;guest&gt;");
    expect(mail.html).not.toContain("<guest>");
  });
});

describe("cohost invite", () => {
  it("normalizes emails", () => {
    expect(normalizeEmail("  Pat@Example.COM ")).toBe("pat@example.com");
  });

  it("builds a sign-in invite email", () => {
    const mail = cohostInviteEmail({
      hostName: "Alex <host>",
      eventTitle: "Mia’s party",
      childName: "Mia",
      acceptUrl: "https://tiny-bash.com/login?next=%2Fdashboard",
    });
    expect(mail.subject).toMatch(/Co-host invite/i);
    expect(mail.html).toContain("Sign in to view the invite");
    expect(mail.html).toContain("Alex &lt;host&gt;");
    expect(mail.html).toContain("https://tiny-bash.com/login?next=%2Fdashboard");
  });
});
