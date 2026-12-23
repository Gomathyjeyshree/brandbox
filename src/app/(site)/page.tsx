import { getClients, getFeaturedProjects, getHome, getServices, getSettings } from "@/lib/data/public";
import { asList, type Stat, type TitleText } from "@/lib/utils";
import { CinematicHero } from "@/components/site/CinematicHero";
import { BrandStatement } from "@/components/site/BrandStatement";
import { BrandShowcase, type Touchpoint } from "@/components/site/BrandShowcase";
import { HorizontalWork } from "@/components/site/HorizontalWork";
import { StoryScroll } from "@/components/site/StoryScroll";
import { LogoMarquee } from "@/components/site/ClientWall";
import { CtaBand } from "@/components/site/CtaBand";
import { SectionHead } from "@/components/site/SectionHead";
import { ProcessSteps } from "@/components/site/ProcessTimeline";
import { Counter } from "@/components/motion/Counter";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { Decor } from "@/components/site/Decor";

export default async function HomePage() {
  const [home, settings, featured, services, clients] = await Promise.all([getHome(), getSettings(), getFeaturedProjects(), getServices(), getClients()]);
  if (!home || !settings) return <p className="wrap py-40">Site content has not been set up yet. Run the database seed.</p>;
  const stats = asList<Stat>(home.stats);
  const steps = asList<TitleText>(home.whyItems);
  const touchpoints = asList<Touchpoint>(home.brandingItems);

  return (
    <>
      <CinematicHero
        eyebrow={home.heroEyebrow}
        heading={home.heroHeading}
        description={home.heroDescription}
        tags={home.heroTags}
        showImage={home.heroMediaType === "IMAGE" ? home.heroMediaUrl : null}
        primary={{ text: home.primaryCtaText, href: home.primaryCtaHref }}
        secondary={{ text: home.secondaryCtaText, href: home.secondaryCtaHref }}
      />

      {/* What we make possible */}
      <section className="section-y tint-mint relative isolate overflow-hidden">
        <Decor corner="tr" />
        <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
          <SectionHead eyebrow="What we make possible" title={home.aboutHeading} text={home.aboutText} />
          {stats.length > 0 && (
            <Stagger className="grid grid-cols-2 gap-4">
              {stats.map((s, i) => (
                <StaggerItem key={i} className={`relative overflow-hidden rounded-[24px] p-6 text-white shadow-[0_24px_50px_-24px_rgba(9,70,111,.6)] md:p-8 ${i % 2 ? "bg-navy" : "bg-coral"}`}>
                  <Counter value={s.value} className={`block font-display text-[clamp(48px,5vw,76px)] font-bold leading-none tracking-tight ${i % 2 ? "text-sun" : "text-white"}`} />
                  <span className="mt-3 block text-[17px] font-semibold text-white/90">{s.label}</span>
                  <span className="hex absolute -bottom-6 -right-6 size-24 bg-white/10" aria-hidden />
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </div>
      </section>

      {/* Services: one pinned chapter per service */}
      {services.length > 0 && (
        <StoryScroll intro={home.storyIntro} chapters={services.map((s) => ({ id: s.id, slug: s.slug, title: s.title, shortDescription: s.shortDescription, imageUrl: s.imageUrl, videoUrl: s.videoUrl, category: s.category }))} />
      )}

      {/* Branding: a scroll-lit statement, then the touchpoints showcase */}
      {home.brandingText && <BrandStatement eyebrow={home.brandingEyebrow || undefined} text={home.brandingText} />}
      {home.brandingHeading && touchpoints.length > 0 && <BrandShowcase eyebrow={home.brandingEyebrow || undefined} heading={home.brandingHeading} items={touchpoints} />}

      {/* The Brandbox way */}
      {steps.length > 0 && (
        <section className="section-y tint-coral relative isolate overflow-hidden">
          <Decor corner="bl" />
          <div className="wrap">
            <SectionHead eyebrow="The Brandbox way" title={home.whyHeading} action={<ButtonLink href="/services" variant="outline">Our services</ButtonLink>} />
            <ProcessSteps steps={steps} images={["/ai/ev-summit.jpg", "/ai/svc-activation.jpg", "/ai/build-2.jpg", "/ai/about-moment.jpg"]} className="mt-14" />
          </div>
        </section>
      )}

      <HorizontalWork projects={featured} heading={home.featuredHeading} />

      {/* Clientele */}
      {clients.length > 0 && (
        <section className="section-y tint-sky relative isolate overflow-hidden">
          <Decor corner="tr" />
          <div className="wrap">
            <SectionHead eyebrow="Clientele" title="Brands that trust the box." action={<ButtonLink href="/clients" variant="outline">See all clients</ButtonLink>} />
          </div>
          <Reveal className="mt-12">
            <LogoMarquee clients={clients} />
          </Reveal>
        </section>
      )}

      <CtaBand eyebrow={home.ctaText} heading={home.ctaHeading} button={home.ctaButtonText} phone={settings.phone} whatsapp={settings.whatsapp} />
    </>
  );
}
