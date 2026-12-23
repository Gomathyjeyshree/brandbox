import type { Metadata } from "next";
import { Suspense } from "react";
import { getProjects, getSettings } from "@/lib/data/public";
import { CATEGORIES, CATEGORY_COLOR } from "@/lib/utils";
import { CtaBand } from "@/components/site/CtaBand";
import { PortfolioGrid } from "@/components/site/PortfolioGrid";
import { SectionHead } from "@/components/site/SectionHead";
import { PageFlow } from "@/components/site/PageFlow";
import { CategoryPanels } from "@/components/site/CategoryPanels";
import { WorkHero } from "@/components/site/WorkHero";

export const metadata: Metadata = { title: "Our Work", description: "Corporate experiences, live productions and audience-first activations by Brandbox." };

export default async function WorkPage() {
  const [projects, settings] = await Promise.all([getProjects(), getSettings()]);

  // Every figure below is counted from the published projects, nothing is typed in by hand.
  // A joint project ("Tata Motors · Shell") counts each brand once.
  const clients = new Set(projects.flatMap((p) => (p.client ?? "").split(/\s*[·,&]\s*|\s+and\s+/i)).map((c) => c.trim().toLowerCase()).filter(Boolean)).size;
  const cats = CATEGORIES.map((c) => {
    const list = projects.filter((p) => p.category === c.value);
    return { ...c, count: list.length, cover: list.find((p) => p.images[0])?.images[0].url };
  }).filter((c) => c.count > 0);
  const stats = [
    { value: projects.length, label: "Projects" },
    { value: cats.length, label: "Categories" },
    ...(clients ? [{ value: clients, label: "Brands" }] : []),
  ];

  return (
    <>
      <WorkHero title="Moments made *to be remembered.*" lead="A growing collection of corporate experiences, live productions and audience-first activations." photos={projects.flatMap((p) => p.images[0]?.url ?? [])} stats={stats} />

      <PageFlow variant="strands" colors={CATEGORIES.map((c) => CATEGORY_COLOR[c.value])}>
      {cats.length > 1 && (
        <section className="section-y relative isolate overflow-hidden">
          <div className="wrap">
            <SectionHead light eyebrow="Browse by category" title="Find the work *closest to your brief.*" />
            <CategoryPanels cats={cats} />
          </div>
        </section>
      )}

      <section id="projects" className="section-y relative isolate scroll-mt-24 overflow-hidden">
        <div className="wrap">
          {projects.length === 0 ? (
            <p className="rounded-3xl bg-card p-12 text-center text-mute ring-1 ring-line">Projects will appear here soon.</p>
          ) : (
            <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-card" />}>
              <PortfolioGrid projects={projects} />
            </Suspense>
          )}
        </div>
      </section>

      {settings && <CtaBand heading="Your project could be next." button="Start planning" phone={settings.phone} whatsapp={settings.whatsapp} />}
      </PageFlow>
    </>
  );
}
