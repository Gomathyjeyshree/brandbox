import type { Metadata } from "next";
import { getClients, getHome, getSettings } from "@/lib/data/public";
import { PageHead } from "@/components/site/PageHead";
import { ClientWall, LogoMarquee } from "@/components/site/ClientWall";
import { CtaBand } from "@/components/site/CtaBand";
import { Decor } from "@/components/site/Decor";

export const metadata: Metadata = { title: "Clientele", description: "Brands BrandBox has worked with." };

export default async function ClientsPage() {
  const [clients, home, settings] = await Promise.all([getClients(), getHome(), getSettings()]);
  return (
    <>
      <PageHead tone="coral" image="/showcase/branding-lobby.jpg" crumb="Clientele" eyebrow="Clientele" title="Brands that trust *the box.*" lead="From jewellery and banking to real estate, tiles and security, these are some of the brands we have worked with." />
      <section className="section-y tint-sun relative isolate overflow-hidden">
        <Decor corner="br" />
        <div className="wrap">
          {clients.length ? <ClientWall clients={clients} /> : <p className="text-mute">Client logos will appear here soon.</p>}
        </div>
        <div className="mt-16">
          <LogoMarquee clients={clients} />
        </div>
      </section>
      {home && settings && <CtaBand eyebrow={home.ctaText} heading={home.ctaHeading} button={home.ctaButtonText} phone={settings.phone} whatsapp={settings.whatsapp} />}
    </>
  );
}
