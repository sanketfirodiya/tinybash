import { NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { generatePartyArtwork } from "@/lib/artwork/generate";
import { MAX_ARTWORK_GENERATIONS } from "@/lib/artwork/prompt";
import { isEventManager } from "@/lib/host-access";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { eventId?: string } | null;
  const eventId = body?.eventId;
  if (!eventId) {
    return NextResponse.json({ error: "eventId required" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!(await isEventManager(supabase, eventId, user))) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const { data: event } = await supabase.from("events").select("*").eq("id", eventId).single();

  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  if (event.artwork_generations >= MAX_ARTWORK_GENERATIONS) {
    return NextResponse.json(
      { error: `You've used all ${MAX_ARTWORK_GENERATIONS} artwork generations for this invite` },
      { status: 429 },
    );
  }

  if (event.artwork_status === "generating") {
    return NextResponse.json({ ok: true, pending: true });
  }

  const { data: claimed } = await supabase
    .from("events")
    .update({ artwork_status: "generating" })
    .eq("id", eventId)
    .neq("artwork_status", "generating")
    .select("id")
    .maybeSingle();

  if (!claimed) {
    return NextResponse.json({ ok: true, pending: true });
  }

  try {
    const buffer = await generatePartyArtwork({
      description: (event.theme ?? "").trim() || event.description,
      childName: event.child_name,
    });

    const path = `${event.host_id}/${eventId}/${Date.now()}.png`;
    const service = createServiceClient();
    const { error: uploadError } = await service.storage
      .from("event-artwork")
      .upload(path, buffer, { contentType: "image/png", upsert: true });

    if (uploadError) throw new Error(uploadError.message);

    const { error: updateError } = await supabase
      .from("events")
      .update({
        artwork_status: "ready",
        artwork_path: path,
        artwork_generations: event.artwork_generations + 1,
      })
      .eq("id", eventId);

    if (updateError) throw new Error(updateError.message);

    return NextResponse.json({ ok: true, path });
  } catch (err) {
    await supabase
      .from("events")
      .update({ artwork_status: "failed" })
      .eq("id", eventId);

    const message = err instanceof Error ? err.message : "Artwork generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
