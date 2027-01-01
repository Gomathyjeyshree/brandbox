import Image from "next/image";
import { asList } from "@/lib/utils";
import { getClients, getFeaturedProjects, getServices, getSettings } from "@/lib/data/public";
import { pageMetadata } from "@/lib/seo-metadata";
import { ServicesStory } from "@/components/site/ServicesStory";
import { WorkStrip } from "@/components/site/WorkStrip";
import { LogoMarquee } from "@/components/site/ClientWall";
import { Reveal } from "@/components/motion/Reveal";
import { Magnetic } from "@/components/motion/Magnetic";
import { ButtonLink } from "@/components/ui/Button";

// Rendered on request: the database is not there while the host builds (lib/data/public.ts)
export const instant = false;

export const generateMetadata = () => pageMetadata("services");

export default async function ServicesPage() {
  const [services, projects, clients, settings] = await Promise.all([getServices(), getFeaturedProjects(), getClients(), getSettings()]);

  const portfolio = settings?.showPortfolio ?? false;

  return (
    <>
      <ServicesStory portfolio={portfolio} services={services.map((s) => ({ id: s.id, slug: s.slug, title: s.title, description: s.description, points: asList<string>(s.points), imageUrl: s.imageUrl, videoUrl: s.videoUrl, category: s.category }))} />
      <WorkStrip projects={projects} link={portfolio} />

      {clients.length > 0 && (
        <section aria-label="Our clients" className="bg-navy-deep pb-16">
          <div className="wrap flex items-center gap-5">
            <h2 className="text-[clamp(20px,1.7vw,26px)] font-bold text-coral">Our Esteemed Clients</h2>
            <span className="h-0.5 w-20 bg-coral" aria-hidden />
          </div>
          <Reveal className="mt-6"><LogoMarquee clients={clients} /></Reveal>
        </section>
      )}

      <section aria-label="Contact us" className="bg-navy-deep pb-20 lg:pb-28">
        <Reveal className="wrap">
          <div className="keep-dark relative isolate flex flex-col items-start justify-between gap-7 overflow-hidden rounded-[40px] bg-[rgb(var(--g-06302a))] px-8 py-11 shadow-[0_0_50px_-14px_rgb(var(--g-a6ec3b)/.55)] ring-1 ring-coral/70 md:flex-row md:items-center md:rounded-full md:px-16">
            <Image src="/gallery/ev-crif-gala.jpg" alt="" fill sizes="(min-width:1600px) 1456px, 92vw" className="-z-10 object-cover opacity-50 [mask-image:linear-gradient(90deg,#000,transparent_65%)]" />
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(var(--g-042822)/.72),transparent)]" aria-hidden />
            <div>
              <h2 className="text-[clamp(26px,2.7vw,42px)] font-extrabold leading-tight text-white">Let’s Create Something <span className="text-coral">Extraordinary</span> Together</h2>
              <p className="mt-2 text-[18px] text-white/90">Get in touch with our team for your next project.</p>
            </div>
            <Magnetic className="shrink-0"><ButtonLink href="/contact">Contact Us</ButtonLink></Magnetic>
          </div>
        </Reveal>
      </section>
    </>
  );
}
