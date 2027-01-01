import type { MetadataRoute } from "next";
import { getProjects, getSeo, getSettings } from "@/lib/data/public";
import { SEO_PAGES } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [seo, projects, settings] = await Promise.all([getSeo(), getProjects(), getSettings()]);
  if (!seo.indexing) return [];
  const portfolio = settings?.showPortfolio ?? false;
  return [
    ...SEO_PAGES.filter((p) => !seo.pages[p.key].noindex && (portfolio || p.key !== "work")).map((p) => ({ url: p.path === "/" ? seo.siteUrl : seo.siteUrl + p.path })),
    ...(portfolio ? projects : []).map((p) => ({ url: `${seo.siteUrl}/portfolio/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
