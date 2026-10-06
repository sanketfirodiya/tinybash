import { ogCardImage, ogSize } from "@/lib/og-card";
import { getPublishedEventBySlug } from "@/lib/public-event";
import { formatEventWhen } from "@/lib/datetime";

export const alt = "Birthday invite";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getPublishedEventBySlug(slug);
  if (!event) {
    return ogCardImage("TinyBash");
  }
  return ogCardImage(
    event.title,
    formatEventWhen(event.starts_at, event.ends_at, event.timezone),
  );
}
