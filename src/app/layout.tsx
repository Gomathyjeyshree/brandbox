import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { HOME_LOADER_SCRIPT } from "@/components/site/HomeLoader";
import { THEME_SCRIPT } from "@/components/site/theme";
import "./globals.css";
import "./accents.css";

// Plus Jakarta Sans for headlines (crisp, professional), Inter for reading text (built for screen legibility).
const display = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--ff-display", display: "swap", weight: ["500", "600", "700", "800"] });
const body = Inter({ subsets: ["latin"], variable: "--ff-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Brandbox Ads & Events | Events That Move Brands", template: "%s | Brandbox Ads & Events" },
  description: "Brand strategy meets sharp event execution. Corporate events, live entertainment, brand activation, production & setup and branding: one team, from the first idea to the final spotlight.",
  openGraph: { type: "website", siteName: "Brandbox Ads & Events", images: ["/gallery/ev-mufg-dance.jpg"] },
};

export const viewport: Viewport = { themeColor: "#fcfaf4", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: HOME_LOADER_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
