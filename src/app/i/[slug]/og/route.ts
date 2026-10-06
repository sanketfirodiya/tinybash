import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getPublishedEventBySlug } from "@/lib/public-event";
import { formatEventWhen } from "@/lib/datetime";
import { ogCardImage } from "@/lib/og-card";

export const runtime = "nodejs";

async function artworkResponse(slug: string, includeBody: boolean) {
  const event = await getPublishedEventBySlug(slug);

  if (event?.artwork_path) {
    if (!includeBody) {
      return new NextResponse(null, {
        status: 200,
        headers: {
          "Content-Type": "image/png",
          "Cache-Control": "public, max-age=3600, s-maxage=86400",
        },
      });
    }

    const service = createServiceClient();
    const { data, error } = await service.storage
      .from("event-artwork")
      .download(event.artwork_path);

    if (!error && data) {
      const bytes = await data.arrayBuffer();
      return new NextResponse(bytes, {
        headers: {
          "Content-Type": "image/png",
          "Cache-Control": "public, max-age=3600, s-maxage=86400",
        },
      });
    }
  }

  if (!includeBody) {
    return new NextResponse(null, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=300, s-maxage=3600",
      },
    });
  }

  const card = event
    ? ogCardImage(
        event.title,
        formatEventWhen(event.starts_at, event.ends_at, event.timezone),
      )
    : ogCardImage("TinyBash");

  // ImageResponse is a Response subclass — pass through with cache headers.
  const headers = new Headers(card.headers);
  headers.set("Cache-Control", "public, max-age=300, s-maxage=3600");
  return new NextResponse(card.body, { status: card.status, headers });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  return artworkResponse(slug, true);
}

export async function HEAD(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  return artworkResponse(slug, false);
}
