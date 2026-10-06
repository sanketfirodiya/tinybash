import { EventForm } from "@/components/event-form";

export default function NewEventPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-16 sm:px-6">
      <h1 className="font-display text-4xl font-semibold">New birthday invite</h1>
      <p className="mt-1 mb-6 text-ink-soft">
        We’ll create the invite and start painting the artwork right away.
      </p>
      <EventForm mode="create" />
    </main>
  );
}
