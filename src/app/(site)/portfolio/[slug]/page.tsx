import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { getProject, getRelatedProjects, getSeo, getSettings } from "@/lib/data/public";
import { projectSeo } from "@/lib/seo";
import { buildMetadata } from "@/lib/seo-metadata";
import { categoryLabel, categorySlug } from "@/lib/utils";
import { SplitText } from "@/components/motion/SplitText";
import { Reveal } from "@/components/motion/Reveal";
import { ProjectGallery } from "@/components/site/ProjectGallery";
import { JsonLd } from "@/components/site/JsonLd";
import { ProjectCard } from "@/components/site/ProjectCard";
import { ButtonLink } from "@/components/ui/Button";

// Rendered on request: the database is not there while the host builds (lib/data/public.ts)
export const instant = false;

/** No database while building (see lib/data/public.ts), so no project is prerendered. Next.js needs at least one entry. */
export const generateStaticParams = () => [{ slug: "__none__" }];

export async function generateMetadata({ params }: PageProps<"/portfolio/[slug]">): Promise<Metadata> {
  const p = await getProject((await params).slug);
  if (!p) return { title: "Project not found", robots: { index: false } };
  const seo = await getSeo();
  const cover = p.images.find((i) => i.kind === "IMAGE")?.url;
  return buildMetadata(seo, { path: `/portfolio/${p.slug}`, type: "article", image: cover, ...projectSeo(p, categoryLabel(p.category), seo.siteName) });
}

export default async function ProjectPage({ params }: PageProps<"/portfolio/[slug]">) {
  if (!(await getSettings())?.showPortfolio) redirect("/services");
  return (
    <Suspense fallback={<div className="wrap min-h-screen pt-40"><div className="h-20 w-2/3 animate-pulse rounded-2xl bg-card" /></div>}>
      <Project params={params} />
    </Suspense>
  );
}

async function Project({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) notFound();
  const [related, seo] = await Promise.all([getRelatedProjects(p.category, p.slug), getSeo()]);
  const meta = [
    ["Category", categoryLabel(p.category)],
    ["Client", p.client],
    ["Location", p.location],
    ["Date", p.date ? new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }).format(p.date) : null],
  ].filter(([, v]) => v) as [string, string][];

  return (
    <>
      <JsonLd
        data={{
          "@type": "BreadcrumbList",
          itemListElement: [["Home", ""], ["Portfolio", "/portfolio"], [p.title, `/portfolio/${p.slug}`]].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: seo.siteUrl + path })),
        }}
      />
      <section className="pb-12 pt-36 md:pt-44">
        <div className="wrap">
          <Link href={`/portfolio?category=${categorySlug(p.category)}`} className="inline-flex items-center gap-2 text-[17px] font-semibold text-mute hover:text-teal">
            <ArrowLeft className="size-4" aria-hidden /> Back to {categoryLabel(p.category)}
          </Link>
          <SplitText as="h1" onLoad delay={0.45} text={p.title} className="mt-6 max-w-[18ch] text-[clamp(38px,5.4vw,80px)] font-extrabold leading-[1.08] text-heading" />
          <div className="mt-10 grid gap-10 border-t border-line pt-8 md:grid-cols-[1fr_1.4fr]">
            <Reveal delay={0.6}>
              <dl className="grid grid-cols-2 gap-6">
                {meta.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[17px] text-mute">{k}</dt>
                    <dd className="mt-1 text-lg font-extrabold text-heading">{v}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
            <Reveal delay={0.7}>
              <p className="text-[clamp(17px,1.4vw,20px)] leading-relaxed text-white/90">{p.description}</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="wrap section-b">
        {p.images.length ? <ProjectGallery title={p.title} items={p.images.map((i) => ({ id: i.id, url: i.url, alt: i.alt, kind: i.kind, width: i.width, height: i.height }))} /> : <p className="text-mute">Photos coming soon.</p>}
      </section>

      {related.length > 0 && (
        <section className="border-t border-line bg-card section-y">
          <div className="wrap">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
              <h2 className="text-[clamp(30px,3.4vw,48px)] font-extrabold leading-tight text-heading">More {categoryLabel(p.category).toLowerCase()}</h2>
              <ButtonLink href={`/portfolio?category=${categorySlug(p.category)}`} variant="outline">See all</ButtonLink>
            </div>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <li key={r.slug}><ProjectCard p={r} /></li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
