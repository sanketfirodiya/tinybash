import { createClient } from "@/lib/supabase/server";
import type { Event } from "@/lib/database.types";

export async function getPublishedEventBySlug(slug: string): Promise<Event | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("events")
    .select("*")
    .eq("share_slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return data;
}
