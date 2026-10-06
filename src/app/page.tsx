import Link from "next/link";
import { PartyDoodles } from "@/components/party-doodles";

export default function HomePage() {
  return (
    <main className="relative mx-auto min-h-[calc(100svh-5.5rem)] w-full max-w-6xl px-4 pb-40 pt-6 sm:px-6">
      <PartyDoodles />
      <section className="sketch-window fade-up relative z-10 mx-auto max-w-2xl px-8 py-12 sm:px-12 sm:py-16 lg:mx-40">
        <h1 className="font-display text-5xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-6xl">
          TinyBash
        </h1>
        <p className="mt-4 max-w-sm text-xl font-bold leading-snug text-ink-soft">
          Beautiful birthday invites for little humans.
        </p>
        <Link href="/login" className="btn-primary mt-8">
          Create an invite
        </Link>
      </section>
    </main>
  );
}
