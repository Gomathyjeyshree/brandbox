import { getClients, getFeaturedProjects, getHome, getServices, getSettings } from "@/lib/data/public";
import { pageMetadata } from "@/lib/seo-metadata";
import { asList, type Stat, type TitleText } from "@/lib/utils";
import { PageFlow } from "@/components/site/PageFlow";
import { FilmHero } from "@/components/site/FilmHero";
import { BrandStatement } from "@/components/site/BrandStatement";
import { BrandShowcase, type Touchpoint } from "@/components/site/BrandShowcase";
import { EventFormats } from "@/components/site/EventFormats";
import { HorizontalWork } from "@/components/site/HorizontalWork";
import { ServicePanels } from "@/components/site/ServicePanels";
import { ClientWall } from "@/components/site/ClientWall";
import { CtaBand } from "@/components/site/CtaBand";
import { SectionHead } from "@/components/site/SectionHead";
import { ProcessSteps } from "@/components/site/ProcessTimeline";
import { Counter } from "@/components/motion/Counter";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";

// Rendered on request: the database is not there while the host builds (lib/data/public.ts)
export const instant = false;

export const generateMetadata = () => pageMetadata("home");

export default async function HomePage() {
  const [home, settings, featured, services, clients] = await Promise.all([getHome(), getSettings(), getFeaturedProjects(), getServices(), getClients()]);
  if (!home || !settings) return <p className="wrap py-40">Site content has not been set up yet. Run the database seed.</p>;
  const stats = asList<Stat>(home.stats);
  const steps = asList<TitleText>(home.whyItems);
  const touchpoints = asList<Touchpoint>(home.brandingItems);

  return (
    <>
      <FilmHero
        eyebrow={home.heroEyebrow}
        heading={home.heroHeading}
        description={home.heroDescription}
        tags={[...new Set([...asList<string>(home.heroTags), ...asList<string>(home.eventFormats)])]}
        services={services.map(({ slug, title }) => ({ slug, title }))}
        primary={{ text: home.primaryCtaText, href: home.primaryCtaHref }}
        secondary={settings.showPortfolio || !home.secondaryCtaHref.startsWith("/portfolio") ? { text: home.secondaryCtaText, href: home.secondaryCtaHref } : { text: "Explore our services", href: "/services" }}
      />

      <PageFlow>
      {/* What we make possible */}
      <section className="section-y tint-mint relative isolate overflow-hidden">
        <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
          <SectionHead eyebrow="What we make possible" title={home.aboutHeading} text={home.aboutText} />
          {stats.length > 0 && (
            <Stagger className="grid grid-cols-2 gap-4">
              {stats.map((s, i) => {
                const green = i % 4 === 0 || i % 4 === 3; // a chequerboard, two to a row
                return (
                <StaggerItem key={i} className={`relative overflow-hidden rounded-[24px] p-6 shadow-[0_24px_50px_-24px_rgba(0,0,0,.6)] light:shadow-soft md:p-8 ${green ? "bg-coral text-on-accent" : "bg-navy text-white"}`}>
                  <Counter value={s.value} className={`block font-display font-bold leading-[clamp(48px,5vw,76px)] tracking-tight ${/\d/.test(s.value) ? "text-[clamp(48px,5vw,76px)]" : "whitespace-nowrap text-[clamp(27px,2.9vw,46px)]"} ${green ? "text-on-accent" : "text-sun"}`} />
                  <span className="mt-3 block text-[17px] font-semibold opacity-90">{s.label}</span>
                  <span className="hex absolute -bottom-6 -right-6 size-24 bg-white/10" aria-hidden />
                </StaggerItem>
                );
              })}
            </Stagger>
          )}
        </div>
      </section>

      <EventFormats heading={home.formatsHeading} core={asList<string>(home.coreServices)} />

      {/* Services: photo panels */}
      <ServicePanels services={services} intro={home.storyIntro} />

      {/* Branding: a large statement, then the touchpoints showcase */}
      {home.brandingText && <BrandStatement eyebrow={home.brandingEyebrow || undefined} text={home.brandingText} />}
      {home.brandingHeading && touchpoints.length > 0 && <BrandShowcase eyebrow={home.brandingEyebrow || undefined} heading={home.brandingHeading} items={touchpoints} />}

      {/* The Brandbox way */}
      {steps.length > 0 && (
        <section className="section-y tint-coral relative isolate overflow-hidden">
          <div className="wrap">
            <SectionHead eyebrow="The Brandbox way" title={home.whyHeading} action={<ButtonLink href="/services" variant="outline">Our services</ButtonLink>} />
            <ProcessSteps steps={steps} images={["/gallery/ev-melbourne-seminar.jpg", "/gallery/ev-led-stage.jpg", "/gallery/ev-rigging.jpg", "/gallery/ev-mufg-awards.jpg"]} className="mt-14" />
          </div>
        </section>
      )}

      <HorizontalWork projects={featured} heading={home.featuredHeading} link={settings.showPortfolio} />

      {/* Clientele */}
      {clients.length > 0 && (
        <section id="clients" className="section-y tint-sky relative isolate scroll-mt-20 overflow-hidden">
          <div className="wrap">
            <SectionHead eyebrow="Clientele" title="Brands that trust the box." />
            <div className="mt-10"><ClientWall clients={clients} /></div>
          </div>
        </section>
      )}

      <CtaBand eyebrow={home.ctaText} heading={home.ctaHeading} button={home.ctaButtonText} phone={settings.phone} whatsapp={settings.whatsapp} />
      </PageFlow>
    </>
  );
}
