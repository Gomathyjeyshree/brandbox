import { Header } from "@/components/site/Header";
import { AccentSwitch } from "@/components/site/AccentSwitch";
import { Footer } from "@/components/site/Footer";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { HomeLoader } from "@/components/site/HomeLoader";
import { ProjectDialog } from "@/components/site/ProjectDialog";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Suspense } from "react";
import type { Viewport } from "next";
import { JsonLd } from "@/components/site/JsonLd";
import { getSeo, getServices, getSettings } from "@/lib/data/public";

// Rendered on request: the database is not there while the host builds (lib/data/public.ts)
export const instant = false;

export const viewport: Viewport = { themeColor: "#0a0b08" };

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, seo, services] = await Promise.all([getSettings(), getSeo(), getServices()]);
  return (
    <div className="site min-h-svh">
      <HomeLoader />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-full focus:bg-coral focus:px-5 focus:py-3 focus:text-white">
        Skip to content
      </a>
      {settings && (
        <JsonLd
          data={{
            "@graph": [
              { "@type": "WebSite", "@id": `${seo.siteUrl}/#website`, url: seo.siteUrl, name: seo.siteName, publisher: { "@id": `${seo.siteUrl}/#business` } },
              {
                "@type": "ProfessionalService",
                "@id": `${seo.siteUrl}/#business`,
                name: settings.companyName,
                description: seo.pages.home.description,
                url: seo.siteUrl,
                logo: `${seo.siteUrl}/brand/brandbox-logo.png`,
                image: new URL(seo.shareImage, seo.siteUrl).href,
                telephone: settings.phone,
                email: settings.email ?? undefined,
                address: settings.address,
                hasMap: settings.mapsUrl ?? undefined,
                location: settings.branchAddress ? { "@type": "Place", name: `${settings.companyName}, branch office`, address: settings.branchAddress, hasMap: settings.branchMapsUrl ?? undefined } : undefined,
                sameAs: settings.socialLinks.map((l) => l.url),
                hasOfferCatalog: { "@type": "OfferCatalog", name: "Services", itemListElement: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, description: s.shortDescription, url: `${seo.siteUrl}/services#${s.slug}` } })) },
              },
            ],
          }}
        />
      )}
      <Suspense fallback={null}>
        <SmoothScroll />
      </Suspense>
      <Header phone={settings?.phone ?? ""} showPortfolio={settings?.showPortfolio ?? false} />
      <main id="main">{children}</main>
      <Footer />
      <ProjectDialog />
      <AccentSwitch />
      {settings?.whatsapp && <WhatsAppButton number={settings.whatsapp} />}
    </div>
  );
}
