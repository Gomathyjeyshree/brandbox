import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getProjects, getSettings } from "@/lib/data/public";
import { CATEGORIES, CATEGORY_COLOR } from "@/lib/utils";
import { CtaBand } from "@/components/site/CtaBand";
import { PageHead } from "@/components/site/PageHead";
import { PortfolioGrid } from "@/components/site/PortfolioGrid";
import { SectionHead } from "@/components/site/SectionHead";
import { Decor } from "@/components/site/Decor";
import { Media } from "@/components/ui/Media";
import { Rise } from "@/components/site/Banner";

export const metadata: Metadata = { title: "Our Work", description: "Corporate experiences, live productions and audience-first activations by Brandbox." };

export default async function WorkPage() {
  const [projects, settings] = await Promise.all([getProjects(), getSettings()]);

  // Every figure below is counted from the published projects, nothing is typed in by hand.
  // A joint project ("Tata Motors · Shell") counts each brand once.
  const clients = new Set(projects.flatMap((p) => (p.client ?? "").split(/\s*[·,&]\s*|\s+and\s+/i)).map((c) => c.trim().toLowerCase()).filter(Boolean)).size;
  const cats = CATEGORIES.map((c) => {
    const list = projects.filter((p) => p.category === c.value);
    return { ...c, count: list.length, cover: list.find((p) => p.images[0])?.images[0] };
  }).filter((c) => c.count > 0);
  const stats = [
    { value: projects.length, label: "Projects" },
    { value: cats.length, label: "Categories" },
    ...(clients ? [{ value: clients, label: "Brands" }] : []),
  ];

  return (
    <>
      <PageHead image="/ai/hero-show.jpg" crumb="Work" eyebrow="Selected work" title="Moments made *to be remembered.*" lead="A growing collection of corporate experiences, live productions and audience-first activations.">
        {projects.length > 0 && (
          <Rise delay={0.5} className="mt-9 flex flex-wrap gap-3">
            {stats.map((s) => (
              <div key={s.label} className="min-w-[120px] rounded-2xl bg-white/12 px-5 py-3.5 ring-1 ring-white/25 backdrop-blur">
                <span className="block font-display text-[30px] font-extrabold leading-none text-sun">{s.value}</span>
                <span className="mt-1.5 block text-[15px] font-semibold text-white/90">{s.label}</span>
              </div>
            ))}
          </Rise>
        )}
      </PageHead>

      <section id="projects" className="section-y tint-sky relative isolate scroll-mt-24 overflow-hidden">
        <Decor corner="tr" />
        <div className="wrap">
          {projects.length === 0 ? (
            <p className="rounded-3xl bg-white p-12 text-center text-mute ring-1 ring-line">Projects will appear here soon.</p>
          ) : (
            <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-card" />}>
              <PortfolioGrid projects={projects} />
            </Suspense>
          )}
        </div>
      </section>

      {/* Browse by category: a dark, cinematic band with one cover per category */}
      {cats.length > 1 && (
        <section className="section-y relative isolate overflow-hidden bg-[linear-gradient(160deg,#0a3d62_0%,#062f4b_55%,#041d30_100%)] text-white">
          <div className="pointer-events-none absolute -left-32 -top-32 -z-10 size-[480px] rounded-full bg-teal/25 blur-[120px]" aria-hidden />
          <div className="pointer-events-none absolute -bottom-40 right-0 -z-10 size-[460px] rounded-full bg-coral/20 blur-[120px]" aria-hidden />
          <div className="wrap">
            <SectionHead light eyebrow="Browse by category" title="Find the work *closest to your brief.*" />
            <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {cats.map((c, i) => (
                <li key={c.value}>
                  <Link href={`/work?category=${c.slug}#projects`} className="group relative block aspect-[3/4] overflow-hidden rounded-[26px] ring-1 ring-white/10">
                    {c.cover && <Media src={c.cover.url} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-110" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#041d30] via-[#041d30]/40 to-transparent" />
                    <span className="absolute left-5 top-5 font-display text-[15px] font-extrabold text-white/80">{String(i + 1).padStart(2, "0")}</span>
                    <span className="absolute right-5 top-5 grid size-11 place-items-center rounded-full bg-white/15 ring-1 ring-white/30 backdrop-blur transition-colors duration-500 group-hover:bg-coral">
                      <ArrowUpRight className="size-5 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
                    </span>
                    <div className="absolute inset-x-0 bottom-0 p-6">
                      <span className="hex block size-4" style={{ background: CATEGORY_COLOR[c.value] }} aria-hidden />
                      <h3 className="mt-3 text-[26px] font-bold text-white">{c.label}</h3>
                      <p className="mt-1 text-[16px] font-semibold text-white/85">
                        {c.count} {c.count === 1 ? "project" : "projects"}
                      </p>
                      <span className="mt-4 block h-1 w-10 rounded-full transition-[width] duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:w-full" style={{ background: CATEGORY_COLOR[c.value] }} aria-hidden />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {settings && <CtaBand heading="Your project could be next." button="Start planning" phone={settings.phone} whatsapp={settings.whatsapp} />}
    </>
  );
}
