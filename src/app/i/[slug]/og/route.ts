import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getPublishedEventBySlug } from "@/lib/public-event";

async function artworkResponse(slug: string, includeBody: boolean) {
  const event = await getPublishedEventBySlug(slug);
  if (!event?.artwork_path) {
    return new NextResponse(null, { status: 404 });
  }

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

  if (error || !data) {
    return new NextResponse(null, { status: 404 });
  }

  const bytes = await data.arrayBuffer();
  return new NextResponse(bytes, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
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
