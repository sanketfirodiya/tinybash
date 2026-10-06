import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getPublishedEventBySlug } from "@/lib/public-event";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const event = await getPublishedEventBySlug(slug);
  if (!event?.artwork_path) {
    return new NextResponse(null, { status: 404 });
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
