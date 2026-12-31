import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { env } from "@/server/env";
import "./style.css";

export const metadata: Metadata = {
  metadataBase: new URL(env.appUrl),
  title: { default: "chairstand: who gets up fewer times than in spring?", template: "%s | chairstand" },
  description: "For senior fitness classes. A phone counts how often each person stands up from a chair in 30 seconds and shows who has dropped below their own usual. No video is kept.",
  openGraph: { type: "website", siteName: "chairstand", images: [{ url: "/share.png", width: 1200, height: 630, alt: "Who gets up fewer times than in spring? An older person rising from a plum hall chair under a scoreboard" }] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#cfe8dc" };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><head><link rel="preload" as="font" type="font/woff2" crossOrigin="" href="/fonts/rokkitt.woff2" /></head><body>{children}</body></html>;
}
