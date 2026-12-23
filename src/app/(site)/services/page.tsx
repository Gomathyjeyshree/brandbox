import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { getHome, getProjects, getServices, getSettings } from "@/lib/data/public";
import { asList, categorySlug } from "@/lib/utils";
import { ServicesHero } from "@/components/site/ServicesHero";
import { BrandTouchpoints } from "@/components/site/BrandTouchpoints";
import type { Touchpoint } from "@/components/site/BrandShowcase";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { ScrubVideo } from "@/components/motion/ScrubVideo";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { Magnetic } from "@/components/motion/Magnetic";
import { ButtonLink } from "@/components/ui/Button";
import { CtaBand } from "@/components/site/CtaBand";
import { ServiceMotif } from "@/components/site/ServiceMotif";
import { Decor } from "@/components/site/Decor";
import { ServiceJump } from "@/components/site/ServiceJump";
import { ProcessSteps } from "@/components/site/ProcessTimeline";
import { SectionHead } from "@/components/site/SectionHead";

export const metadata: Metadata = { title: "Event & Branding Services", description: "Corporate events, live & entertainment, brand activation, production & setup and branding. Creative ideas, production discipline." };

const TINTS = ["tint-mint", "tint-sun", "tint-sky", "tint-coral"];
const HEX = ["#fec951", "#3fbfae", "#f58342", "#ef4a40", "#33a6a2", "#245d8b"];

export default async function ServicesPage() {
  const [services, projects, home, settings] = await Promise.all([getServices(), getProjects(), getHome(), getSettings()]);
  const steps = asList<{ title: string; text: string }>(home?.whyItems ?? []);
  const count = (cat: string) => projects.filter((p) => p.category === cat).length;

  return (
    <>
      <ServicesHero services={services} />

      {/* Jump links stay pinned only while the service list is on screen */}
      <div>
        {services.length > 1 && <ServiceJump items={services.map((s, i) => ({ slug: s.slug, title: s.title, color: HEX[i % HEX.length] }))} />}

        {services.length === 0 ? (
          <p className="wrap py-24 text-mute">Services will appear here soon.</p>
        ) : (
          <div className="relative isolate overflow-hidden">
            <Decor corner="tr" />
            <div className="wrap section-y grid gap-10 md:gap-14">
              {services.map((s, i) => (
                <article key={s.id} id={s.slug} className={`relative isolate scroll-mt-40 overflow-hidden rounded-[36px] p-6 shadow-soft ring-1 ring-black/5 sm:p-10 lg:p-14 ${TINTS[i % TINTS.length]}`}>
                  {/* Big outline number as a watermark */}
                  <span aria-hidden className={`text-outline pointer-events-none absolute -top-6 -z-10 select-none font-display text-[clamp(140px,18vw,260px)] font-extrabold leading-none text-navy opacity-[0.07] ${i % 2 ? "-left-2" : "-right-2"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
                    {/* Media */}
                    <div className={i % 2 ? "lg:order-2" : ""}>
                      <div className="relative">
                        {s.videoUrl ? (
                          <ScrubVideo src={s.videoUrl} poster={s.imageUrl} className="aspect-[4/3] rounded-[26px]" />
                        ) : (
                          <ParallaxImage src={s.imageUrl} alt={s.title} from={i % 2 ? "right" : "left"} className="aspect-[4/3] rounded-[26px] shadow-soft ring-4 ring-white" sizes="(max-width: 1024px) 100vw, 50vw" />
                        )}
                        <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-1.5 text-[14px] font-bold text-navy shadow-soft backdrop-blur">
                          <span className="hex inline-block size-2.5" style={{ background: HEX[i % HEX.length] }} />
                          {s.category}
                        </span>
                        <div className={`absolute -bottom-8 hidden w-44 rounded-[22px] bg-navy-deep p-3 shadow-soft sm:block ${i % 2 ? "-left-6" : "-right-6"}`}>
                          <ServiceMotif kind={s.category} className="w-full" />
                        </div>
                      </div>
                    </div>

                    {/* Text */}
                    <div>
                      <div className="flex items-center gap-4">
                        <span className="hex grid size-14 shrink-0 place-items-center text-[18px] font-extrabold text-ink" style={{ background: HEX[i % HEX.length] }}>
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="logo-bar h-1 flex-1 rounded-full opacity-60" aria-hidden />
                      </div>
                      <SplitText as="h2" text={s.title} className="mt-6 text-[clamp(34px,3.8vw,56px)] font-extrabold leading-[1.1] text-navy" />
                      <Reveal delay={0.1}>
                        <p className="mt-4 text-[clamp(19px,1.6vw,23px)] font-semibold leading-snug text-teal">{s.shortDescription}</p>
                        {s.description !== s.shortDescription && <p className="mt-4 max-w-xl text-[18px] leading-relaxed text-mute">{s.description}</p>}
                      </Reveal>
                      {s.points.length > 0 && (
                        <Stagger className="mt-7 grid gap-3 sm:grid-cols-2">
                          {s.points.map((pt) => (
                            <StaggerItem key={pt} className="flex items-center gap-3 rounded-2xl bg-white/85 px-4 py-3 text-[18px] font-semibold text-ink shadow-[0_1px_2px_rgba(11,34,56,.06)] ring-1 ring-line">
                              <span className="grid size-7 shrink-0 place-items-center rounded-full text-white" style={{ background: HEX[i % HEX.length] }}><Check className="size-4" aria-hidden /></span>
                              {pt}
                            </StaggerItem>
                          ))}
                        </Stagger>
                      )}
                      <Reveal delay={0.2} className="mt-9 flex flex-wrap items-center gap-3">
                        <Magnetic><ButtonLink href="/contact">Tell us your brief</ButtonLink></Magnetic>
                        {count(s.category) > 0 && (
                          <Link href={`/work?category=${categorySlug(s.category)}`} className="inline-flex min-h-12 items-center px-3 text-[18px] font-bold text-navy underline decoration-2 underline-offset-[6px] hover:text-coral">
                            See related work ({count(s.category)})
                          </Link>
                        )}
                      </Reveal>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* How we deliver: the same process as the home page */}
      {home && steps.length > 0 && (
        <section className="section-y tint-sky relative isolate overflow-hidden">
          <Decor corner="bl" />
          <div className="wrap">
            <SectionHead eyebrow="How we deliver" title={home.whyHeading} action={<ButtonLink href="/contact" variant="outline">Start a project</ButtonLink>} />
            <ProcessSteps steps={steps} images={["/ai/build-1.jpg", "/ai/svc-production.jpg", "/ai/build-3.jpg", "/ai/hero-show.jpg"]} className="mt-14" />
          </div>
        </section>
      )}

      {home?.brandingHeading && (
        <BrandTouchpoints eyebrow={home.brandingEyebrow || undefined} heading={home.brandingHeading} text={home.brandingText || undefined} items={asList<Touchpoint>(home.brandingItems)} />
      )}

      {home && settings && <CtaBand eyebrow="Need a combination?" heading="That’s where we do our best work." button="Tell us your brief" phone={settings.phone} whatsapp={settings.whatsapp} />}
    </>
  );
}
