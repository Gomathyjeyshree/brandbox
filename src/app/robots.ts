import type { MetadataRoute } from "next";
import { getSeo } from "@/lib/data/public";

/** When indexing is switched off the pages carry a noindex tag; crawling stays allowed so search engines can read it. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const { siteUrl } = await getSeo();
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }, sitemap: `${siteUrl}/sitemap.xml` };
}
