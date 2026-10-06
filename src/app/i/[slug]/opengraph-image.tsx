import { ImageResponse } from "next/og";
import { createServiceClient } from "@/lib/supabase/server";
import { getPublishedEventBySlug } from "@/lib/public-event";

export const alt = "Birthday invite";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getPublishedEventBySlug(slug);
  const artwork = event?.artwork_path ? await loadArtworkDataUrl(event.artwork_path) : null;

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

  const title = event?.title ?? "TinyBash";
  const subtitle = event
    ? `Celebrating ${event.child_name}`
    : "Beautiful birthday invites for little humans.";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#efe4cf",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            background: "#fffaf3",
            border: "5px solid #3d342c",
            borderRadius: 36,
            padding: "56px 64px",
            width: 900,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 64,
              fontWeight: 700,
              color: "#2c241c",
              fontFamily: "Georgia, serif",
              lineHeight: 1.1,
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 16,
              fontSize: 28,
              fontWeight: 700,
              color: "#5c4f42",
            }}
          >
            {subtitle}
          </div>
        </div>
      </div>
    ),
    { ...size },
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
