import type { MetadataRoute } from "next";
import { getProjects, getSeo } from "@/lib/data/public";
import { SEO_PAGES } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [seo, projects] = await Promise.all([getSeo(), getProjects()]);
  if (!seo.indexing) return [];
  return [
    ...SEO_PAGES.filter((p) => !seo.pages[p.key].noindex).map((p) => ({ url: p.path === "/" ? seo.siteUrl : seo.siteUrl + p.path })),
    ...projects.map((p) => ({ url: `${seo.siteUrl}/work/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
