import type { Metadata } from "next";
import { Compass, Target } from "lucide-react";
import { getAbout, getHome, getSettings } from "@/lib/data/public";
import { asList, type Stat, type TitleText } from "@/lib/utils";
import { AboutHero } from "@/components/site/AboutHero";
import { AboutValues } from "@/components/site/AboutValues";
import { SectionHead } from "@/components/site/SectionHead";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { ProcessSteps } from "@/components/site/ProcessTimeline";
import { CtaBand } from "@/components/site/CtaBand";
import { Decor } from "@/components/site/Decor";

export const metadata: Metadata = { title: "About Brandbox | Creative Event Partners", description: "Brandbox Ads & Events launched in 2022 with a simple belief: when our clients grow, we grow." };

export default async function AboutPage() {
  const [about, home, settings] = await Promise.all([getAbout(), getHome(), getSettings()]);
  if (!about || !home || !settings) return null;
  const highlights = asList<TitleText>(about.highlights);
  const steps = asList<TitleText>(about.processSteps);
  const paragraphs = about.body.split(/\n{2,}/).filter(Boolean);

  return (
    <>
      <AboutHero heading={about.heading} intro={about.intro} images={["/ai/ev-dealer-meet.jpg", "/ai/ev-gala.jpg", "/ai/build-2.jpg"]} stats={asList<Stat>(home.stats)} />

      {/* Story */}
      <section id="story" className="section-y tint-sun relative isolate scroll-mt-24 overflow-hidden">
        <Decor corner="tr" />
        <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="grid grid-cols-5 gap-4">
            <ParallaxImage src={about.imageUrl} alt="The Brandbox team at work" priority className="col-span-3 aspect-[3/4] rounded-[26px]" sizes="(max-width: 1024px) 60vw, 30vw" />
            {about.secondImageUrl && <ParallaxImage src={about.secondImageUrl} alt="An audience at a Brandbox event" from="right" className="col-span-2 mt-16 aspect-[3/5] rounded-[26px]" sizes="(max-width: 1024px) 40vw, 20vw" />}
          </div>
          <div>
            <p className="eyebrow">Our story</p>
            {paragraphs.map((p, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <p className={i === 0 ? "mt-5 text-[clamp(20px,1.8vw,26px)] font-bold leading-snug text-navy" : "mt-5 text-[18px] leading-relaxed text-mute"}>{p}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & vision */}
      {(about.mission || about.vision) && (
        <section className="section-b">
          <Stagger className="wrap grid gap-5 md:grid-cols-2">
            {about.mission && (
              <StaggerItem className="relative overflow-hidden rounded-[28px] bg-navy p-8 text-white md:p-11">
                <Target className="size-9 text-sun" aria-hidden />
                <p className="mt-8 text-[17px] font-extrabold uppercase tracking-[0.14em] text-sun">Mission</p>
                <h2 className="mt-3 text-[clamp(24px,2.4vw,34px)] font-extrabold leading-tight">{about.mission}</h2>
              </StaggerItem>
            )}
            {about.vision && (
              <StaggerItem className="relative overflow-hidden rounded-[28px] bg-teal p-8 text-white md:p-11">
                <Compass className="size-9 text-white" aria-hidden />
                <p className="mt-8 text-[17px] font-extrabold uppercase tracking-[0.14em] text-white/90">Vision</p>
                <h2 className="mt-3 text-[clamp(24px,2.4vw,34px)] font-extrabold leading-tight">{about.vision}</h2>
              </StaggerItem>
            )}
          </Stagger>
        </section>
      )}

      {/* Why Brandbox: the values as the six segments of the logo */}
      <AboutValues eyebrow="Why Brandbox" heading={about.whyHeading || "Details make the difference."} items={highlights} />

      {steps.length > 0 && (
        <section className="section-y tint-coral relative isolate overflow-hidden">
          <Decor corner="bl" />
          <div className="wrap">
            <SectionHead eyebrow="The Brandbox way" title={about.processHeading} />
            <ProcessSteps steps={steps} className="mt-14" />
          </div>
        </section>
      )}

      <CtaBand eyebrow={home.ctaText} heading={home.ctaHeading} button="Work with us" phone={settings.phone} whatsapp={settings.whatsapp} />
    </>
  );
}
