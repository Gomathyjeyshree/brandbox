import { getAbout, getHome, getProjects, getSettings } from "@/lib/data/public";
import { pageMetadata } from "@/lib/seo-metadata";
import { asList, type Stat, type TitleText } from "@/lib/utils";
import { AboutHero } from "@/components/site/AboutHero";
import { AboutValues } from "@/components/site/AboutValues";
import { SectionHead } from "@/components/site/SectionHead";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { LogoMark } from "@/components/ui/Logo";
import { Reveal } from "@/components/motion/Reveal";
import { PathSteps } from "@/components/site/PathSteps";
import { CtaBand } from "@/components/site/CtaBand";
import { PageFlow } from "@/components/site/PageFlow";
import { AboutPurpose } from "@/components/site/AboutPurpose";

// Rendered on request: the database is not there while the host builds (lib/data/public.ts)
export const instant = false;

export const generateMetadata = () => pageMetadata("about");

export default async function AboutPage() {
  const [about, home, settings, projects] = await Promise.all([getAbout(), getHome(), getSettings(), getProjects()]);
  if (!about || !home || !settings) return null;
  const highlights = asList<TitleText>(about.highlights);
  const steps = asList<TitleText>(about.processSteps);
  const paragraphs = about.body.split(/\n{2,}/).filter(Boolean);

  return (
    <>
      <AboutHero heading={about.heading} intro={about.intro} stats={asList<Stat>(home.stats)} photos={projects.flatMap((p) => p.images[0]?.url ?? [])} />

      <PageFlow variant="strands">
      {/* Story */}
      <section id="story" className="section-y relative isolate scroll-mt-24 overflow-hidden">
        <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* A stage photo with a second one tucked into its corner */}
          <div className="relative pb-16 pr-8 sm:pb-20 sm:pr-16">
            <span className="hex absolute -left-6 -top-7 -z-10 size-32 bg-coral/25" aria-hidden />
            <ParallaxImage src={about.imageUrl} alt="A Brandbox team member facing a stage lit for a gala evening" priority className="aspect-[4/3] rounded-[30px] ring-1 ring-coral/50" sizes="(max-width: 1024px) 90vw, 46vw" strength={5} />
            {about.secondImageUrl && <ParallaxImage src={about.secondImageUrl} alt="Checking the stage and lights before the guests arrive" from="right" className="!absolute bottom-0 right-0 aspect-square w-[46%] rounded-[26px] shadow-[0_24px_50px_-18px_rgba(0,0,0,.6)] ring-4 ring-[var(--color-paper)]" sizes="(max-width: 1024px) 45vw, 22vw" strength={5} />}
            <span className="hex absolute bottom-3 left-[6%] grid h-[112px] w-[98px] place-items-center bg-coral sm:h-[130px] sm:w-[113px]" aria-hidden><span className="hex grid h-[104px] w-[91px] place-items-center bg-[rgb(var(--g-041514))] light:bg-snow sm:h-[121px] sm:w-[105px]"><LogoMark className="size-14 sm:size-16" /></span></span>
          </div>
          <div>
            <p className="eyebrow">Our story</p>
            {paragraphs[0] && <h2 className="mt-5 font-display text-[clamp(24px,2.5vw,37px)] font-bold leading-[1.28] tracking-[-0.01em] text-heading">{paragraphs[0]}</h2>}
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
