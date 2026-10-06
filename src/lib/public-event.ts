import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database, Event } from "@/lib/database.types";

function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Missing Supabase public credentials");
  }
  return createSupabaseClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function getPublishedEventBySlug(slug: string): Promise<Event | null> {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("events")
    .select("*")
    .eq("share_slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return data;
}

export function publicSiteUrl() {
  const explicit = process.env.PUBLIC_APP_URL?.replace(/\/$/, "");
  if (explicit && !isLocalhost(explicit)) return explicit;
  const next = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  if (next && !isLocalhost(next)) return next;
  return "https://tiny-bash.com";
}

function isLocalhost(url: string) {
  return url.includes("localhost") || url.includes("127.0.0.1");
}
