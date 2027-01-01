import { getHome, getSettings } from "@/lib/data/public";
import { pageMetadata } from "@/lib/seo-metadata";
import { asList, mapsEmbed, type TitleText } from "@/lib/utils";
import { ContactHero } from "@/components/site/ContactHero";
import { ReachUs } from "@/components/site/ReachUs";
import { SectionHead } from "@/components/site/SectionHead";
import { ProcessSteps } from "@/components/site/ProcessTimeline";
import { Decor } from "@/components/site/Decor";

// Rendered on request: the database is not there while the host builds (lib/data/public.ts)
export const instant = false;

export const generateMetadata = () => pageMetadata("contact");

export default async function ContactPage() {
  const [s, home] = await Promise.all([getSettings(), getHome()]);
  if (!s) return null;
  const offices = [{ name: "Head office", address: s.address, map: s.mapsUrl, embed: mapsEmbed(s.address, s.mapsEmbedUrl) }, ...(s.branchAddress ? [{ name: "Branch office", address: s.branchAddress, map: s.branchMapsUrl, embed: mapsEmbed(s.branchAddress) }] : [])];
  const steps = home ? asList<TitleText>(home.whyItems) : [];

  return (
    <>
      <ContactHero />

      {/* Phone, WhatsApp, email, hours and offices: only here (the footer leaves them out on this page) */}
      <section id="reach" className="section-y tint-sun relative isolate scroll-mt-24 overflow-hidden">
        <Decor corner="tr" />
        <div className="wrap">
          <SectionHead eyebrow="Talk to the team" title="Call, chat or *drop in.*" />
          <ReachUs phone={s.phone} whatsapp={s.whatsapp} email={s.email} hours={s.hours || null} offices={offices} />
        </div>
      </section>

      {/* What happens next */}
      {home && steps.length > 0 && (
        <section className="section-y tint-mint relative isolate overflow-hidden">
          <Decor corner="bl" />
          <div className="wrap">
            <SectionHead eyebrow="What happens next" title={home.whyHeading} />
            <ProcessSteps steps={steps} className="mt-14" />
          </div>
        </section>
      )}
    </>
  );
}
