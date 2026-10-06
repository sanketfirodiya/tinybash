import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  htmlLimitedBots:
    /WhatsApp|whatsapp|facebookexternalhit|Facebot|Twitterbot|LinkedInBot|Slackbot|Discordbot|Telegram|Iframely|Embedly|Applebot|Googlebot|bingbot|Pinterest|SkypeUriPreview|redditbot/i,
  turbopack: {
    root: path.join(__dirname),
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/sign/**",
      },
    ],
  },
};

export default nextConfig;
