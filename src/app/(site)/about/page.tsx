import type { Metadata } from "next";
import { getAbout, getHome, getSettings } from "@/lib/data/public";
import { asList, type Stat, type TitleText } from "@/lib/utils";
import { AboutHero } from "@/components/site/AboutHero";
import { AboutValues } from "@/components/site/AboutValues";
import { SectionHead } from "@/components/site/SectionHead";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { Reveal } from "@/components/motion/Reveal";
import { PathSteps } from "@/components/site/PathSteps";
import { ScrollWords } from "@/components/motion/ScrollWords";
import { CtaBand } from "@/components/site/CtaBand";
import { PageFlow } from "@/components/site/PageFlow";
import { AboutPurpose } from "@/components/site/AboutPurpose";

export const metadata: Metadata = { title: "About Brandbox | Creative Event Partners", description: "Brandbox Ads & Events launched in 2022 with a simple belief: when our clients grow, we grow." };

export default async function AboutPage() {
  const [about, home, settings] = await Promise.all([getAbout(), getHome(), getSettings()]);
  if (!about || !home || !settings) return null;
  const highlights = asList<TitleText>(about.highlights);
  const steps = asList<TitleText>(about.processSteps);
  const paragraphs = about.body.split(/\n{2,}/).filter(Boolean);

  return (
    <>
      <AboutHero heading={about.heading} intro={about.intro} stats={asList<Stat>(home.stats)} />

      <PageFlow variant="strands">
      {/* Story */}
      <section id="story" className="section-y relative isolate scroll-mt-24 overflow-hidden">
        <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="grid grid-cols-5 gap-4">
            <ParallaxImage src={about.imageUrl} alt="The Brandbox team at work" priority className="col-span-3 aspect-[3/4] rounded-[26px] ring-1 ring-coral/50" sizes="(max-width: 1024px) 60vw, 30vw" />
            {about.secondImageUrl && <ParallaxImage src={about.secondImageUrl} alt="An audience at a Brandbox event" from="right" className="col-span-2 mt-16 aspect-[3/5] rounded-[26px] ring-1 ring-coral/50" sizes="(max-width: 1024px) 40vw, 20vw" />}
          </div>
          <div>
            <p className="eyebrow">Our story</p>
            {paragraphs[0] && <ScrollWords text={paragraphs[0]} className="mt-5 font-display text-[clamp(22px,2.2vw,33px)] font-bold leading-[1.28] tracking-[-0.01em] text-heading" />}
            {paragraphs.slice(1).map((p, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <p className="mt-6 border-l-2 border-coral pl-5 text-[18px] leading-relaxed text-mute">{p}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & vision */}
      {about.mission && about.vision && <AboutPurpose mission={about.mission} vision={about.vision} />}

      {/* Why Brandbox: the values as the six segments of the logo */}
      <AboutValues eyebrow="Why Brandbox" heading={about.whyHeading || "Details make the difference."} items={highlights} />

      {steps.length > 0 && (
        <section className="section-y relative isolate overflow-hidden">
          <div className="wrap">
            <SectionHead eyebrow="The Brandbox way" title={about.processHeading} />
            <PathSteps steps={steps} />
          </div>
        </section>
      )}

      <CtaBand eyebrow={home.ctaText} heading={home.ctaHeading} button="Work with us" phone={settings.phone} whatsapp={settings.whatsapp} />
      </PageFlow>
    </>
  );
}
