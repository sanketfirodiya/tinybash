"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function LoginForm({ nextPath }: { nextPath: string }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function signInWithGoogle() {
    setError(null);
    setPending(true);
    const supabase = createClient();
    document.cookie = `tb_auth_next=${encodeURIComponent(nextPath)}; Path=/; Max-Age=600; SameSite=Lax`;
    const redirectTo = `${window.location.origin}/auth/callback`;
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (authError) {
      setError(authError.message);
      setPending(false);
    }
  }

  async function signInWithEmail(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setPending(true);
    const supabase = createClient();
    document.cookie = `tb_auth_next=${encodeURIComponent(nextPath)}; Path=/; Max-Age=600; SameSite=Lax`;
    const emailRedirectTo = `${window.location.origin}/auth/callback`;
    const { error: authError } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo },
    });
    setPending(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    setMessage("Check your email for a magic link to sign in.");
  }

  return (
    <div className="story-card mx-auto w-full max-w-md p-6 sm:p-8">
      <h1 className="font-display text-3xl font-semibold">Host sign in</h1>
      <p className="mt-2 text-sm text-ink-soft">
        Sign in to create birthday invites for little humans.
      </p>

      <button
        type="button"
        onClick={signInWithGoogle}
        disabled={pending}
        className="btn-secondary mt-6 w-full"
      >
        Continue with Google
      </button>

      <div className="my-6 flex items-center gap-3 text-xs font-bold uppercase tracking-wide text-ink-soft">
        <span className="h-px flex-1 bg-stroke" />
        or email
        <span className="h-px flex-1 bg-stroke" />
      </div>

      <form onSubmit={signInWithEmail} className="space-y-4">
        <div>
          <label htmlFor="email" className="story-label">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="story-input"
            placeholder="you@example.com"
          />
        </div>
        <button type="submit" disabled={pending} className="btn-primary w-full">
          {pending ? "Sending…" : "Send magic link"}
        </button>
      </form>

      {message && (
        <p className="mt-4 rounded-xl bg-sage/20 px-3 py-2 text-sm font-semibold text-sage-deep">
          {message}
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-xl bg-blush/30 px-3 py-2 text-sm font-semibold text-blush-deep">
          {error}
        </p>
      )}
    </div>
  );
}
