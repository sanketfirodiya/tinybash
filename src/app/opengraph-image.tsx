import { ogCardImage, ogSize } from "@/lib/og-card";

export const alt = "TinyBash";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogCardImage("TinyBash");
}
