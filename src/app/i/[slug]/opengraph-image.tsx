import { ImageResponse } from "next/og";
import { createServiceClient } from "@/lib/supabase/server";
import { getPublishedEventBySlug } from "@/lib/public-event";
import { formatEventWhen } from "@/lib/datetime";
import { ogCardImage, ogSize } from "@/lib/og-card";

export const alt = "Birthday invite";
export const size = ogSize;
export const contentType = "image/png";
export const runtime = "nodejs";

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

  const artwork = event.artwork_path
    ? await loadArtworkDataUrl(event.artwork_path)
    : null;

  if (artwork) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            background: "#efe4cf",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={artwork}
            alt=""
            width={1200}
            height={630}
            style={{ objectFit: "cover", width: 1200, height: 630 }}
          />
        </div>
      ),
      { ...size },
    );
  }

  return ogCardImage(
    event.title,
    formatEventWhen(event.starts_at, event.ends_at, event.timezone),
  );
}

async function loadArtworkDataUrl(path: string) {
  try {
    const service = createServiceClient();
    const { data, error } = await service.storage.from("event-artwork").download(path);
    if (error || !data) return null;
    const buf = Buffer.from(await data.arrayBuffer());
    return `data:image/png;base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}
