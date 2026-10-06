import OpenAI from "openai";
import { buildArtworkPrompt } from "@/lib/artwork/prompt";

export async function generatePartyArtwork(options: {
  description: string;
  childName: string;
}): Promise<Buffer> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  const openai = new OpenAI({ apiKey });
  const prompt = buildArtworkPrompt(options.description, options.childName);

  const result = await openai.images.generate({
    model: "gpt-image-1",
    prompt,
    size: "1024x1024",
    quality: "high",
  });

  const image = result.data?.[0];
  if (!image) {
    throw new Error("OpenAI returned no image data");
  }

  if (image.b64_json) {
    return Buffer.from(image.b64_json, "base64");
  }

  if (image.url) {
    const res = await fetch(image.url);
    if (!res.ok) throw new Error("Failed to download generated image");
    return Buffer.from(await res.arrayBuffer());
  }

  throw new Error("OpenAI image response missing b64_json and url");
}
