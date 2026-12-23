import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { AccentSwitch } from "@/components/site/AccentSwitch";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import type { Viewport } from "next";
import { getSettings } from "@/lib/data/public";

export const viewport: Viewport = { themeColor: "#020d0d" };

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <div className="site min-h-svh">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-full focus:bg-coral focus:px-5 focus:py-3 focus:text-white">
        Skip to content
      </a>
      <SmoothScroll />
      <Header phone={settings?.phone ?? ""} />
      <main id="main">{children}</main>
      <Footer />
      <AccentSwitch />
      {settings?.whatsapp && <WhatsAppButton number={settings.whatsapp} />}
    </div>
  );
}
