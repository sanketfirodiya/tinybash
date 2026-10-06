import { createServiceClient } from "@/lib/supabase/server";

export async function getArtworkSignedUrl(
  path: string | null,
): Promise<string | null> {
  if (!path) return null;
  try {
    const service = createServiceClient();
    const { data, error } = await service.storage
      .from("event-artwork")
      .createSignedUrl(path, 60 * 60);
    if (error) return null;
    return data.signedUrl;
  } catch {
    return null;
  }
}
