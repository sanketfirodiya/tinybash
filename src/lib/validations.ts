import { z } from "zod";

const usTimezones = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Phoenix",
  "America/Anchorage",
  "Pacific/Honolulu",
] as const;

export const MAX_ADDITIONAL_ATTENDEES = 10;

export const eventFormSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required").max(120),
    description: z.string().trim().max(2000).default(""),
    child_name: z.string().trim().min(1, "Child name is required").max(80),
    child_age: z
      .union([z.literal(""), z.coerce.number().int().min(0).max(12)])
      .transform((v) => (v === "" ? null : v)),
    event_date: z.string().min(1, "Event date is required"),
    start_time: z.string().min(1, "Start time is required"),
    end_time: z.string().optional().default(""),
    timezone: z.enum(usTimezones).default("America/Los_Angeles"),
    venue_name: z.string().trim().max(160).default(""),
    venue_address: z.string().trim().max(300).default(""),
    guest_list_visibility: z
      .enum(["host_only", "verified_rsvp"])
      .default("verified_rsvp"),
  })
  .superRefine((data, ctx) => {
    if (data.end_time && data.end_time <= data.start_time) {
      ctx.addIssue({
        code: "custom",
        message: "End time must be after start time",
        path: ["end_time"],
      });
    }
  });

export type EventFormValues = z.infer<typeof eventFormSchema>;

export const rsvpFormSchema = z.object({
  parent_name: z.string().trim().min(1, "Your name is required").max(80),
  child_name: z.string().trim().min(1, "Child name is required").max(80),
  response: z.enum(["yes", "no"]),
  note: z.string().trim().max(500).default(""),
  additional_attendees: z
    .array(z.string().trim().min(1).max(80))
    .max(MAX_ADDITIONAL_ATTENDEES)
    .default([]),
});

export type RsvpFormValues = z.infer<typeof rsvpFormSchema>;

export { usTimezones };
