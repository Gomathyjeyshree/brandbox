import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { getSettings } from "@/lib/data/public";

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
    </div>
  );
}
