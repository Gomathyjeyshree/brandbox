import { MapPin } from "lucide-react";
import { getHome, getSettings } from "@/lib/data/public";
import { pageMetadata } from "@/lib/seo-metadata";
import { asList, mapsEmbed, type TitleText } from "@/lib/utils";
import { ContactHero } from "@/components/site/ContactHero";
import { ContactForm } from "@/components/site/ContactForm";
import { SectionHead } from "@/components/site/SectionHead";
import { ProcessSteps } from "@/components/site/ProcessTimeline";
import { Reveal } from "@/components/motion/Reveal";
import { Decor } from "@/components/site/Decor";

export const generateMetadata = () => pageMetadata("contact");

export default async function ContactPage() {
  const [s, home] = await Promise.all([getSettings(), getHome()]);
  if (!s) return null;
  const offices = [{ name: "Head office", address: s.address, map: s.mapsUrl }, ...(s.branchAddress ? [{ name: "Branch office", address: s.branchAddress, map: s.branchMapsUrl }] : [])];
  const steps = home ? asList<TitleText>(home.whyItems) : [];

  return (
    <>
      <ContactHero phone={s.phone} whatsapp={s.whatsapp} email={s.email} hours={s.hours || null} offices={offices} />

      {/* The brief, beside the map */}
      <section id="brief" className="section-y tint-sun relative isolate scroll-mt-24 overflow-hidden">
        <Decor corner="tr" />
        <div className="wrap">
          <SectionHead eyebrow="Your brief" title="Tell us about the *moment you have in mind.*" text="A few details are enough to start. We’ll come back with questions, ideas and a plan." />
          <div className="mt-12 grid items-start gap-8 lg:mt-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-10">
            <Reveal>
              <ContactForm />
            </Reveal>
            <Reveal delay={0.1} className="lg:sticky lg:top-28">
              <div id="map" className="overflow-hidden rounded-[28px] bg-card shadow-soft ring-1 ring-line">
                <div className="logo-bar h-1.5" aria-hidden />
                <iframe title={`Map: ${s.address}`} src={mapsEmbed(s.address, s.mapsEmbedUrl)} className="h-[340px] w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
                <ul className="divide-y divide-line">
                  {offices.map((o, i) => (
                    <li key={o.name} className="flex items-start gap-3 p-5">
                      <span className="hex grid size-10 shrink-0 place-items-center text-ink" style={{ background: i ? "#3fbfae" : "#fec951" }}><MapPin className="size-4" aria-hidden /></span>
                      <div className="min-w-0">
                        <p className="text-[14px] font-extrabold uppercase tracking-[0.12em] text-mute">{o.name}</p>
                        <p className="mt-0.5 text-[17px] font-bold leading-snug text-heading">{o.address}</p>
                        {o.map && (
                          <a href={o.map} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-[17px] font-bold text-coral underline decoration-2 underline-offset-4">
                            Get directions<span className="sr-only"> to the {o.name.toLowerCase()}</span>
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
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
