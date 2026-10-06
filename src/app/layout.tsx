import type { Metadata } from "next";
import { Fraunces, Nunito } from "next/font/google";
import "./globals.css";
import { PartyScene } from "@/components/party-scene";
import { SiteHeader } from "@/components/site-header";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3002"),
  title: {
    default: "TinyBash — Beautiful birthday invites for little humans",
    template: "%s · TinyBash",
  },
  description: "Beautiful birthday invites for little humans.",
  openGraph: {
    type: "website",
    siteName: "TinyBash",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${nunito.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <PartyScene />
        <SiteHeader />
        <div className="flex-1">{children}</div>
      </body>
    </html>
  );
}
