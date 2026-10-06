import { NextResponse } from "next/server";
import sharp from "sharp";
import { createServiceClient } from "@/lib/supabase/server";
import { getPublishedEventBySlug } from "@/lib/public-event";
import { formatEventWhen } from "@/lib/datetime";
import { ogCardImage } from "@/lib/og-card";

export const runtime = "nodejs";

/** WhatsApp wants og images under ~600KB; raw OpenAI PNGs are ~2MB. */
async function toShareJpeg(input: Buffer) {
  return sharp(input)
    .resize(1200, 630, { fit: "cover", position: "centre" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
}

function jpegResponse(body: Buffer, maxAge: number) {
  return new NextResponse(new Uint8Array(body), {
    status: 200,
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(body.byteLength),
      "Cache-Control": `public, max-age=${maxAge}, s-maxage=${maxAge}`,
    },
  });
}

async function artworkResponse(slug: string, includeBody: boolean) {
  const event = await getPublishedEventBySlug(slug);

  if (event?.artwork_path) {
    if (!includeBody) {
      return new NextResponse(null, {
        status: 200,
        headers: {
          "Content-Type": "image/jpeg",
          "Cache-Control": "public, max-age=3600, s-maxage=86400",
        },
      });
    }

    const service = createServiceClient();
    const { data, error } = await service.storage
      .from("event-artwork")
      .download(event.artwork_path);

    if (!error && data) {
      try {
        const jpeg = await toShareJpeg(Buffer.from(await data.arrayBuffer()));
        return jpegResponse(jpeg, 86400);
      } catch {
        // fall through to pear card
      }
    }
  }

  if (!includeBody) {
    return new NextResponse(null, {
      status: 200,
      headers: {
        "Content-Type": "image/jpeg",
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

  const png = Buffer.from(await card.arrayBuffer());
  const jpeg = await toShareJpeg(png);
  return jpegResponse(jpeg, 3600);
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
